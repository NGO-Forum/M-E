<?php

namespace App\Http\Controllers;

use App\Models\Report;
use App\Models\ReportTemplate;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use OpenAI\Laravel\Facades\OpenAI;
use Barryvdh\DomPDF\Facade\Pdf;
use PhpOffice\PhpWord\PhpWord;
use PhpOffice\PhpWord\IOFactory;

class ReportCustomController extends Controller
{
    /* =========================
     * READ / UPDATE
     * ========================= */

    public function show(Report $report)
    {
        $this->authorizeReport($report);

        return response()->json([
            'report_id' => $report->id,
            'report_json' => $report->report_json,
            'filters' => $report->filters,
            'template_id' => $report->template_id,
        ]);
    }

    public function update(Request $request, Report $report)
    {
        $this->authorizeReport($report);

        $validated = $request->validate([
            'report_json' => 'required|array',
            'title' => 'nullable|string|max:255',
            'status' => 'nullable|in:draft,generated,final',
        ]);

        $report->update([
            'report_json' => $validated['report_json'],
            'title' => $validated['title'] ?? $report->title,
            'status' => $validated['status'] ?? 'draft',
        ]);

        return response()->json(['ok' => true]);
    }

    /* =========================
     * GENERATE
     * ========================= */

    public function generate(Request $request)
    {
        $validated = $request->validate([
            'template' => 'required|string',

            'scope' => 'required|in:all,project,program,donor',
            'project_id' => 'nullable|integer',
            'program_id' => 'nullable|integer',
            'donor_code' => 'nullable|string',

            'date_from' => 'nullable|date',
            'date_to' => 'nullable|date|after_or_equal:date_from',
        ]);

        // scope checks
        if ($validated['scope'] === 'project' && empty($validated['project_id'])) {
            return response()->json(['message' => 'Validation error', 'errors' => [
                'project_id' => ['project_id is required when scope=project'],
            ]], 422);
        }
        if ($validated['scope'] === 'program' && empty($validated['program_id'])) {
            return response()->json(['message' => 'Validation error', 'errors' => [
                'program_id' => ['program_id is required when scope=program'],
            ]], 422);
        }
        if ($validated['scope'] === 'donor' && empty($validated['donor_code'])) {
            return response()->json(['message' => 'Validation error', 'errors' => [
                'donor_code' => ['donor_code is required when scope=donor'],
            ]], 422);
        }

        $template = ReportTemplate::where('code', $validated['template'])
            ->where('is_active', true)
            ->firstOrFail();

        // 1) Build full facts pack from ALL related tables
        $dataPack = $this->buildDataPackFull($validated);

        // 2) Pre-fill schema tables/bullets/kpis so UI always shows real rows
        $schema = $template->schema;
        $schema = $this->injectFactsIntoSchemaSmart($schema, $validated, $dataPack);

        // 3) Prepare OpenAI payload
        $systemPrompt = $this->professionalSystemPrompt($template->system_prompt);

        $userPayload = json_encode([
            'schema' => $schema,
            'filters' => $validated,
            'data' => $dataPack,
            'rules' => [
                'return_strict_json' => true,
                'no_markdown' => true,
                'no_extra_text' => true,
                'no_invented_numbers' => true,
                'if_missing' => 'Data not available for this period.',
            ],
        ], JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);

        // 4) OpenAI call
        try {
            $resp = OpenAI::chat()->create([
                'model' => 'gpt-4o-mini',
                'temperature' => 0.2,
                'response_format' => ['type' => 'json_object'],
                'messages' => [
                    ['role' => 'system', 'content' => $systemPrompt],
                    ['role' => 'user', 'content' => $userPayload],
                ],
            ]);
        } catch (\Throwable $e) {
            return response()->json([
                'message' => 'OpenAI request failed. The context might be too large.',
                'error' => $e->getMessage(),
            ], 500);
        }

        $content = $resp->choices[0]->message->content ?? '';

        // 5) Decode safely
        try {
            $reportJson = json_decode($content, true, 512, JSON_THROW_ON_ERROR);
        } catch (\Throwable $e) {
            $maybe = $this->extractJsonObject($content);
            if (!$maybe) {
                return response()->json(['message' => 'OpenAI returned invalid JSON', 'raw' => $content], 422);
            }
            $reportJson = json_decode($maybe, true);
            if (!is_array($reportJson)) {
                return response()->json(['message' => 'OpenAI returned invalid JSON', 'raw' => $content], 422);
            }
        }

        // 6) Save
        $report = Report::create([
            'template_id' => $template->id,
            'user_id' => Auth::id(),
            'filters' => $validated,
            'report_json' => $reportJson,
            'status' => 'generated',
            'title' => data_get($reportJson, 'meta.title'),
        ]);

        return response()->json([
            'report_id' => $report->id,
            'report_json' => $reportJson,
        ]);
    }

    /* =========================
     * EXPORTS
     * ========================= */

    public function exportPdf(Report $report)
    {
        $this->authorizeReport($report);

        $pdf = Pdf::loadView('reports.pdf', [
            'report' => $report,
            'doc' => $report->report_json,
        ])->setPaper('a4');

        return $pdf->download('report-' . $report->id . '.pdf');
    }

    public function exportWord(Report $report)
    {
        $this->authorizeReport($report);

        $doc = $report->report_json;

        $phpWord = new PhpWord();
        $section = $phpWord->addSection();

        // Safe Header Strings
        $title = data_get($doc, 'meta.title') ?? ('Report ' . $report->id);
        $safeTitle = htmlspecialchars((string)$title, ENT_COMPAT, 'UTF-8');
        $section->addTitle($safeTitle, 1);

        $from = data_get($doc, 'meta.period.from', '—');
        $to = data_get($doc, 'meta.period.to', '—');
        $periodText = htmlspecialchars('Period: ' . $from . ' to ' . $to, ENT_COMPAT, 'UTF-8');
        $section->addText($periodText);

        foreach (($doc['sections'] ?? []) as $sec) {
            $secTitle = htmlspecialchars($sec['title'] ?? 'Section', ENT_COMPAT, 'UTF-8');
            $section->addTitle($secTitle, 2);

            foreach (($sec['content'] ?? []) as $block) {
                $this->writeWordBlock($section, $block);
            }
        }

        $tmp = storage_path('app/report-' . $report->id . '.docx');
        IOFactory::createWriter($phpWord, 'Word2007')->save($tmp);

        // --- CRITICAL FIX FOR CORRUPT DOCX ---
        // Wipe output buffer before downloading to ensure purely raw ZIP data is sent
        if (ob_get_length()) {
            ob_end_clean();
        }

        return response()->download($tmp)->deleteFileAfterSend(true);
    }

    private function writeWordBlock($section, array $block): void
    {
        $type = $block['type'] ?? 'paragraph';

        switch ($type) {
            case 'paragraph':
                $safeText = htmlspecialchars($block['text'] ?? '', ENT_COMPAT, 'UTF-8');
                $section->addText($safeText);
                break;

            case 'bullets':
                foreach (($block['items'] ?? []) as $item) {
                    $safeItem = htmlspecialchars((string)$item, ENT_COMPAT, 'UTF-8');
                    $section->addListItem($safeItem, 0);
                }
                break;

            case 'subsection':
                $safeTitle = htmlspecialchars($block['title'] ?? 'Subsection', ENT_COMPAT, 'UTF-8');
                $section->addTitle($safeTitle, 3);
                foreach (($block['blocks'] ?? []) as $b) {
                    $this->writeWordBlock($section, $b);
                }
                break;

            case 'table':
                $table = $section->addTable(['borderSize' => 6, 'borderColor' => '999999', 'cellMargin' => 80]);
                $cols = $block['columns'] ?? [];
                $rows = $block['rows'] ?? [];

                if ($cols) {
                    $table->addRow();
                    foreach ($cols as $c) {
                        $safeCol = htmlspecialchars((string)$c, ENT_COMPAT, 'UTF-8');
                        $table->addCell(2000, ['bgColor' => 'F2F2F2'])->addText($safeCol, ['bold' => true]);
                    }
                }

                foreach ($rows as $r) {
                    $table->addRow();
                    foreach ((array)$r as $cell) {
                        $safeCell = htmlspecialchars((string)($cell ?? ''), ENT_COMPAT, 'UTF-8');
                        $table->addCell(2000)->addText($safeCell);
                    }
                }
                break;

            case 'kpis':
                foreach (($block['items'] ?? []) as $k) {
                    $safeLabel = htmlspecialchars($k['label'] ?? 'KPI', ENT_COMPAT, 'UTF-8');
                    $safeValue = htmlspecialchars($k['value'] ?? '—', ENT_COMPAT, 'UTF-8');
                    $section->addText($safeLabel . ': ' . $safeValue, ['bold' => true]);
                }
                break;

            case 'image':
                if (!empty($block['url'])) {
                    try {
                        // Suppress warnings in case URL is inaccessible
                        $imageContent = @file_get_contents($block['url']);

                        if ($imageContent) {
                            $tempImage = tempnam(sys_get_temp_dir(), 'phpword_img_');
                            file_put_contents($tempImage, $imageContent);

                            $section->addImage($tempImage, ['width' => 400, 'alignment' => 'center']);

                            $safeCaption = htmlspecialchars($block['caption'] ?? '', ENT_COMPAT, 'UTF-8');
                            if ($safeCaption) {
                                $section->addText($safeCaption, ['italic' => true], ['alignment' => 'center']);
                            }
                        } else {
                            $section->addText('[Image could not be loaded]');
                        }
                    } catch (\Exception $e) {
                        $section->addText('[Image Error: ' . htmlspecialchars($e->getMessage(), ENT_COMPAT, 'UTF-8') . ']');
                    }
                }
                break;

            case 'chart':
                $safeTitle = htmlspecialchars($block['title'] ?? 'Data Visualization', ENT_COMPAT, 'UTF-8');
                $section->addText('[Chart: ' . $safeTitle . ']', ['bold' => true]);
                $section->addText('Chart data is available in the digital version of this report.');
                break;
        }
    }

    /* =========================
     * FULL DATA PACK (ALL RELATIONS)
     * ========================= */

    private function buildDataPackFull(array $filters): array
    {
        $scope = $filters['scope'];
        $dateFrom = $filters['date_from'] ?? null;
        $dateTo = $filters['date_to'] ?? null;

        // Determine year for yearly targets
        $year = null;
        if (!empty($dateFrom)) $year = (int)substr($dateFrom, 0, 4);

        /* ---------- Projects in scope ---------- */
        $projectQuery = DB::table('projects')->select('id', 'project_code', 'project_name', 'project_goal', 'project_start', 'project_end');

        if ($scope === 'project') $projectQuery->where('id', (int)$filters['project_id']);

        // If program scope, find projects via project_program
        if ($scope === 'program') {
            $projectIds = DB::table('project_program')->where('program_id', (int)$filters['program_id'])->pluck('project_id')->all();
            $projectQuery->whereIn('id', $projectIds ?: [-1]);
        }

        $projects = $projectQuery->orderBy('id', 'desc')->get();
        $projectIds = $projects->pluck('id')->all();

        /* ---------- Programs in scope ---------- */
        $programQuery = DB::table('programs')->select('id', 'name');

        if ($scope === 'program') $programQuery->where('id', (int)$filters['program_id']);
        if ($scope === 'project' && !empty($projectIds)) {
            $programIds = DB::table('project_program')->whereIn('project_id', $projectIds)->pluck('program_id')->all();
            $programQuery->whereIn('id', $programIds ?: [-1]);
        }

        $programs = $programQuery->orderBy('name')->get();
        $programIds = $programs->pluck('id')->all();

        /* ---------- Activities (+ filters & date overlap) ---------- */
        $actQ = DB::table('activities')
            ->leftJoin('projects', 'projects.id', '=', 'activities.project_id')
            ->leftJoin('programs', 'programs.id', '=', 'activities.program_id')
            ->select(
                'activities.id',
                'activities.program_id',
                'activities.project_id',
                'activities.component',
                'activities.status',
                'activities.start_date',
                'activities.end_date',
                'activities.planned_budget',
                'activities.annual_budget',
                'activities.donor_name',
                DB::raw('projects.project_name as project_name'),
                DB::raw('projects.project_code as project_code'),
                DB::raw('programs.name as program_name')
            );

        if ($scope === 'program') $actQ->where('activities.program_id', (int)$filters['program_id']);
        if ($scope === 'project') $actQ->where('activities.project_id', (int)$filters['project_id']);

        if ($scope === 'donor') {
            $actQ->whereExists(function ($sub) use ($filters) {
                $sub->select(DB::raw(1))
                    ->from('activity_donors')
                    ->whereColumn('activity_donors.activity_id', 'activities.id')
                    ->where('activity_donors.donor_code', (string)$filters['donor_code']);
            });
        }

        if ($dateFrom) $actQ->where('activities.end_date', '>=', $dateFrom);
        if ($dateTo)   $actQ->where('activities.start_date', '<=', $dateTo);

        $activities = $actQ->orderBy('activities.id', 'desc')->limit($scope === 'all' ? 300 : 300)->get();
        $activityIds = $activities->pluck('id')->all();

        /* ---------- Donors ---------- */
        $donorsByActivity = collect();
        $donorTotals = [];
        if (!empty($activityIds)) {
            $donorsByActivity = DB::table('activity_donors')
                ->select('activity_id', 'donor_code', 'amount')
                ->whereIn('activity_id', $activityIds)
                ->get()
                ->groupBy('activity_id');

            $donorTotals = DB::table('activity_donors')
                ->select('donor_code', DB::raw('SUM(amount) as total_amount'))
                ->whereIn('activity_id', $activityIds)
                ->groupBy('donor_code')
                ->orderByDesc('total_amount')
                ->get()
                ->map(fn($r) => ['donor_code' => (string)$r->donor_code, 'total_amount' => (float)$r->total_amount])
                ->all();
        }

        /* ---------- Outputs (activity_targets + yearly targets) ---------- */
        $targetsByActivity = [];
        $yearlyTargetsByActivity = [];

        if (!empty($activityIds)) {
            $targets = DB::table('activity_targets')
                ->select('activity_id', 'description')
                ->whereIn('activity_id', $activityIds)
                ->get()
                ->groupBy('activity_id');

            foreach ($targets as $aid => $rows) {
                $targetsByActivity[(int)$aid] = $rows->map(fn($r) => ['description' => (string)$r->description])->values()->all();
            }

            $ytQ = DB::table('activity_yearly_targets')
                ->select('activity_id', 'year', 'target')
                ->whereIn('activity_id', $activityIds);

            // optional filter to keep only reporting year
            if ($year !== null) $ytQ->where('year', $year);

            $yt = $ytQ->get()->groupBy('activity_id');
            foreach ($yt as $aid => $rows) {
                $yearlyTargetsByActivity[(int)$aid] = $rows->map(fn($r) => [
                    'year' => (int)$r->year,
                    'target' => (int)$r->target,
                ])->values()->all();
            }
        }

        /* ---------- Progress reports + related tables ---------- */
        $progressReports = collect();
        $progressReportIds = [];

        if (!empty($activityIds)) {
            $prQ = DB::table('progress_reports')
                ->select('id', 'activity_id', 'report_type', 'report_date', 'status', 'notes', 'challenges', 'lessons', 'solution', 'event_name', 'program', 'organizer', 'when', 'where', 'media_url')
                ->whereIn('activity_id', $activityIds);

            if ($dateFrom) $prQ->whereDate('report_date', '>=', $dateFrom);
            if ($dateTo)   $prQ->whereDate('report_date', '<=', $dateTo);

            $progressReports = $prQ->orderBy('report_date', 'desc')->limit(400)->get();
            $progressReportIds = $progressReports->pluck('id')->all();
        }

        $progressAttendances = [];
        $progressAchievements = [];
        $progressDonors = [];
        $progressFiles = [];

        if (!empty($progressReportIds)) {
            if (DB::getSchemaBuilder()->hasTable('progress_attendances')) {
                $progressAttendances = DB::table('progress_attendances')
                    ->whereIn('progress_report_id', $progressReportIds)
                    ->get()
                    ->map(fn($r) => (array)$r)
                    ->all();
            }

            if (DB::getSchemaBuilder()->hasTable('progress_achievements')) {
                $progressAchievements = DB::table('progress_achievements')
                    ->whereIn('progress_report_id', $progressReportIds)
                    ->get()
                    ->map(fn($r) => (array)$r)
                    ->all();
            }

            if (DB::getSchemaBuilder()->hasTable('progress_donors')) {
                $progressDonors = DB::table('progress_donors')
                    ->whereIn('progress_report_id', $progressReportIds)
                    ->get()
                    ->map(fn($r) => (array)$r)
                    ->all();
            }

            if (DB::getSchemaBuilder()->hasTable('progress_files')) {
                $progressFiles = DB::table('progress_files')
                    ->whereIn('progress_report_id', $progressReportIds)
                    ->get()
                    ->map(fn($r) => (array)$r)
                    ->all();
            }
        }

        /* ---------- Planned indicators (project design) ---------- */
        $impactIndicatorsPlanned = [];
        $objectives = [];
        $objectiveIndicatorsPlanned = [];
        $projectPrograms = [];
        $projectFiles = [];

        if (!empty($projectIds)) {
            if (DB::getSchemaBuilder()->hasTable('impact_indicators')) {
                $impactIndicatorsPlanned = DB::table('impact_indicators')
                    ->whereIn('project_id', $projectIds)
                    ->select('id', 'project_id', 'indicator', 'baseline', 'target_year', 'target_value')
                    ->get()
                    ->map(fn($r) => (array)$r)
                    ->all();
            }

            if (DB::getSchemaBuilder()->hasTable('objectives')) {
                $objectives = DB::table('objectives')
                    ->whereIn('project_id', $projectIds)
                    ->select('id', 'project_id', 'outcome')
                    ->get()
                    ->map(fn($r) => (array)$r)
                    ->all();
            }

            $objectiveIds = array_values(array_unique(array_map(fn($o) => (int)$o['id'], $objectives)));
            if (!empty($objectiveIds) && DB::getSchemaBuilder()->hasTable('objective_indicators')) {
                $objectiveIndicatorsPlanned = DB::table('objective_indicators')
                    ->whereIn('objective_id', $objectiveIds)
                    ->select('id', 'objective_id', 'indicator', 'baseline', 'target_year', 'target_value')
                    ->get()
                    ->map(fn($r) => (array)$r)
                    ->all();
            }

            if (DB::getSchemaBuilder()->hasTable('project_program')) {
                $projectPrograms = DB::table('project_program')
                    ->whereIn('project_id', $projectIds)
                    ->get()
                    ->map(fn($r) => (array)$r)
                    ->all();
            }

            if (DB::getSchemaBuilder()->hasTable('project_files')) {
                $projectFiles = DB::table('project_files')
                    ->whereIn('project_id', $projectIds)
                    ->get()
                    ->map(fn($r) => (array)$r)
                    ->all();
            }
        }

        /* ---------- Reported indicators (impact_reports) ---------- */
        $impactReported = $this->loadImpactReported($filters);
        $outcomeReported = $this->loadOutcomeReported($filters);
        $outcomeTargetReports = $this->loadOutcomeTargetReports($filters);

        /* ---------- Financial statements (attachment only) ---------- */
        $financialStatements = [];
        if (DB::getSchemaBuilder()->hasTable('financial_statements')) {
            $financialStatements = DB::table('financial_statements')
                ->select('id', 'attachment', 'created_at')
                ->orderByDesc('id')
                ->limit(200)
                ->get()
                ->map(fn($r) => ['id' => (int)$r->id, 'attachment' => (string)$r->attachment, 'created_at' => (string)$r->created_at])
                ->all();
        }

        /* ---------- Pack activities ---------- */
        $packedActivities = [];
        foreach ($activities as $a) {
            $donorRows = $donorsByActivity[$a->id] ?? collect();
            $donorList = $donorRows->map(fn($d) => ['donor_code' => (string)$d->donor_code, 'amount' => (float)$d->amount])->values()->all();

            $packedActivities[] = [
                'id' => (int)$a->id,
                'program_id' => (int)$a->program_id,
                'program' => (string)($a->program_name ?? ''),
                'project_id' => (int)$a->project_id,
                'project' => (string)($a->project_name ?? ''),
                'project_code' => (string)($a->project_code ?? ''),
                'activity_name' => (string)($a->component ?? ''),
                'status' => (string)($a->status ?? ''),
                'start_date' => $a->start_date,
                'end_date' => $a->end_date,
                'planned_budget' => $a->planned_budget,
                'annual_budget' => $a->annual_budget,
                'donor_name' => $a->donor_name,
                'donors' => $donorList,
                'targets' => $targetsByActivity[(int)$a->id] ?? [],
                'yearly_targets' => $yearlyTargetsByActivity[(int)$a->id] ?? [],
            ];
        }

        /* ---------- Pack progress ---------- */
        $packedProgress = $progressReports->map(function($p) use ($progressFiles) {
            // 1. Find extra files belonging to this specific progress report
            $filesForThisReport = array_filter($progressFiles, function($f) use ($p) {
                return $f['progress_report_id'] == $p->id && $f['type'] === 'image'; // Only grab images
            });
            
            // 2. Convert all file paths to absolute URLs
            $fileUrls = array_map(function($f) {
                return url($f['file_path']);
            }, $filesForThisReport);

            return [
                'id' => (int)$p->id,
                'activity_id' => (int)$p->activity_id,
                'report_type' => (string)$p->report_type,
                'report_date' => (string)$p->report_date,
                'status' => (string)$p->status,
                'event_name' => $p->event_name,
                'program' => $p->program,
                'organizer' => $p->organizer,
                'when' => $p->when,
                'where' => $p->where,
                'notes' => $p->notes,
                'challenges' => $p->challenges,
                'lessons' => $p->lessons,
                'solution' => $p->solution,
                
                // 3. Provide both media sources to the AI as Absolute URLs
                'media_url' => $p->media_url ? url($p->media_url) : null,
                'attached_images' => array_values($fileUrls),
            ];
        })->all();

        /* ---------- KPIs ---------- */
        $completed = 0;
        $inProg = 0;
        $planned = 0;
        foreach ($packedActivities as $a) {
            $st = strtolower($a['status']);
            if ($st === 'completed') $completed++;
            elseif (str_contains($st, 'progress')) $inProg++;
            else $planned++;
        }

        $kpis = [
            ['label' => 'Total Activities', 'value' => (string)count($packedActivities)],
            ['label' => 'Completed', 'value' => (string)$completed],
            ['label' => 'In Progress', 'value' => (string)$inProg],
            ['label' => 'Planned', 'value' => (string)$planned],
        ];

        $partners = array_values(array_unique(array_map(fn($d) => $d['donor_code'], $donorTotals)));

        return [
            'meta' => [
                'scope' => $scope,
                'date_from' => $dateFrom,
                'date_to' => $dateTo,
                'year' => $year,
            ],

            // scope entities
            'projects' => $projects->map(fn($p) => (array)$p)->all(),
            'programs' => $programs->map(fn($p) => (array)$p)->all(),
            'project_program' => $projectPrograms,
            'project_files' => $projectFiles,

            // planned framework
            'impact_indicators_planned' => $impactIndicatorsPlanned,
            'objectives' => $objectives,
            'objective_indicators_planned' => $objectiveIndicatorsPlanned,

            // implementation
            'activities' => $packedActivities,
            'donor_totals' => $donorTotals,
            'funding_partners' => $partners,

            // progress evidence
            'progress_reports' => $packedProgress,
            'progress_attendances' => $progressAttendances,
            'progress_achievements' => $progressAchievements,
            'progress_donors' => $progressDonors,
            'progress_files' => $progressFiles,

            // reported results
            'impact_report_indicators' => $impactReported,
            'outcome_report_indicators' => $outcomeReported,
            'outcome_target_reports' => $outcomeTargetReports,

            // finance
            'financial_statements' => $financialStatements,

            // helper summary
            'kpis' => $kpis,
        ];
    }

    private function loadImpactReported(array $filters): array
    {
        if (!DB::getSchemaBuilder()->hasTable('impact_reports')) return [];
        if (!DB::getSchemaBuilder()->hasTable('impact_report_indicators')) return [];

        $q = DB::table('impact_reports')
            ->join('impact_report_indicators', 'impact_report_indicators.impact_report_id', '=', 'impact_reports.id')
            ->select(
                'impact_reports.report_date',
                'impact_reports.project_id',
                'impact_reports.program_id',
                'impact_report_indicators.impact_indicator_id',
                'impact_report_indicators.name',
                'impact_report_indicators.year',
                'impact_report_indicators.reported_value',
                'impact_report_indicators.progress'
            );

        $scope = $filters['scope'] ?? 'all';
        if ($scope === 'program') $q->where('impact_reports.program_id', (int)$filters['program_id']);
        if ($scope === 'project') $q->where('impact_reports.project_id', (int)$filters['project_id']);

        $from = $filters['date_from'] ?? null;
        $to = $filters['date_to'] ?? null;
        if ($from) $q->whereDate('impact_reports.report_date', '>=', $from);
        if ($to) $q->whereDate('impact_reports.report_date', '<=', $to);

        return $q->orderByDesc('impact_reports.report_date')->limit(1000)->get()
            ->map(fn($r) => [
                'report_date' => (string)$r->report_date,
                'project_id' => (int)$r->project_id,
                'program_id' => (int)$r->program_id,
                'impact_indicator_id' => $r->impact_indicator_id,
                'name' => (string)$r->name,
                'year' => $r->year,
                'reported_value' => $r->reported_value,
                'progress' => $r->progress,
            ])->all();
    }

    private function loadOutcomeReported(array $filters): array
    {
        if (!DB::getSchemaBuilder()->hasTable('impact_reports')) return [];
        if (!DB::getSchemaBuilder()->hasTable('outcome_report_indicators')) return [];

        $q = DB::table('impact_reports')
            ->join('outcome_report_indicators', 'outcome_report_indicators.impact_report_id', '=', 'impact_reports.id')
            ->select(
                'impact_reports.report_date',
                'impact_reports.project_id',
                'impact_reports.program_id',
                'outcome_report_indicators.objective_indicator_id',
                'outcome_report_indicators.name',
                'outcome_report_indicators.year',
                'outcome_report_indicators.reported_value',
                'outcome_report_indicators.progress'
            );

        $scope = $filters['scope'] ?? 'all';
        if ($scope === 'program') $q->where('impact_reports.program_id', (int)$filters['program_id']);
        if ($scope === 'project') $q->where('impact_reports.project_id', (int)$filters['project_id']);

        $from = $filters['date_from'] ?? null;
        $to = $filters['date_to'] ?? null;
        if ($from) $q->whereDate('impact_reports.report_date', '>=', $from);
        if ($to) $q->whereDate('impact_reports.report_date', '<=', $to);

        return $q->orderByDesc('impact_reports.report_date')->limit(1000)->get()
            ->map(fn($r) => [
                'report_date' => (string)$r->report_date,
                'project_id' => (int)$r->project_id,
                'program_id' => (int)$r->program_id,
                'objective_indicator_id' => $r->objective_indicator_id,
                'name' => (string)$r->name,
                'year' => $r->year,
                'reported_value' => $r->reported_value,
                'progress' => $r->progress,
            ])->all();
    }

    private function loadOutcomeTargetReports(array $filters): array
    {
        if (!DB::getSchemaBuilder()->hasTable('outcome_target_reports')) return [];
        if (!DB::getSchemaBuilder()->hasTable('impact_reports')) return [];

        $q = DB::table('impact_reports')
            ->join('outcome_target_reports', 'outcome_target_reports.impact_report_id', '=', 'impact_reports.id')
            ->select('impact_reports.report_date', 'impact_reports.project_id', 'impact_reports.program_id', 'outcome_target_reports.description');

        $scope = $filters['scope'] ?? 'all';
        if ($scope === 'program') $q->where('impact_reports.program_id', (int)$filters['program_id']);
        if ($scope === 'project') $q->where('impact_reports.project_id', (int)$filters['project_id']);

        $from = $filters['date_from'] ?? null;
        $to = $filters['date_to'] ?? null;
        if ($from) $q->whereDate('impact_reports.report_date', '>=', $from);
        if ($to) $q->whereDate('impact_reports.report_date', '<=', $to);

        return $q->orderByDesc('impact_reports.report_date')->limit(500)->get()
            ->map(fn($r) => [
                'report_date' => (string)$r->report_date,
                'project_id' => (int)$r->project_id,
                'program_id' => (int)$r->program_id,
                'description' => (string)$r->description,
            ])->all();
    }

    /* =========================
     * INJECT INTO SCHEMA (SMART)
     * ========================= */

    private function injectFactsIntoSchemaSmart(array $schema, array $filters, array $dataPack): array
    {
        // set report period
        data_set($schema, 'meta.period.from', $filters['date_from'] ?? null);
        data_set($schema, 'meta.period.to', $filters['date_to'] ?? null);

        // kpis
        $kpis = $dataPack['kpis'] ?? [];

        // latest notes per activity + challenges/lessons
        $latestNotes = [];
        $challengeItems = [];
        $lessonItems = [];

        foreach (($dataPack['progress_reports'] ?? []) as $p) {
            $aid = (int)($p['activity_id'] ?? 0);
            if ($aid && !isset($latestNotes[$aid]) && !empty($p['notes'])) $latestNotes[$aid] = $p['notes'];
            if (!empty($p['challenges'])) $challengeItems[] = $p['challenges'];
            if (!empty($p['lessons'])) $lessonItems[] = $p['lessons'];
        }

        $challengeItems = array_values(array_unique(array_filter($challengeItems)));
        if (empty($challengeItems)) $challengeItems = ['Data not available for this period.'];

        $lessonItems = array_values(array_unique(array_filter($lessonItems)));
        if (empty($lessonItems)) $lessonItems = ['Data not available for this period.'];

        // partners
        $partners = $dataPack['funding_partners'] ?? [];
        if (empty($partners)) $partners = ['Data not available for this period.'];

        // activities table rows (generic)
        $rowsActivities = [];
        foreach (($dataPack['activities'] ?? []) as $a) {
            $donorCodes = array_values(array_filter(array_map(fn($d) => $d['donor_code'] ?? '', $a['donors'] ?? [])));
            $donorText = $donorCodes ? implode(', ', $donorCodes) : '—';

            $rowsActivities[] = [
                $a['activity_name'] ?: '—',
                $a['project'] ?: ($a['project_code'] ?: '—'),
                $a['status'] ?: '—',
                $latestNotes[(int)$a['id']] ?? 'Data not available for this period.',
                $donorText,
            ];
        }
        if (empty($rowsActivities)) $rowsActivities = [['Data not available for this period.', '—', '—', '—', '—']];

        // outputs table rows
        $year = $dataPack['meta']['year'] ?? null;
        $rowsOutputs = [];
        foreach (($dataPack['activities'] ?? []) as $a) {
            $aid = (int)$a['id'];
            $targetForYear = null;
            foreach (($a['yearly_targets'] ?? []) as $yt) {
                if ($year !== null && (int)$yt['year'] === (int)$year) {
                    $targetForYear = (int)$yt['target'];
                    break;
                }
            }
            foreach (($a['targets'] ?? []) as $t) {
                $rowsOutputs[] = [
                    (string)($t['description'] ?? '—'),
                    $targetForYear !== null ? (string)$targetForYear : 'Data not available for this period.',
                    'Data not available for this period.',
                    $a['status'] ?: '—',
                    $latestNotes[$aid] ?? 'Data not available for this period.',
                ];
            }
        }
        if (empty($rowsOutputs)) $rowsOutputs = [['Data not available for this period.', '—', '—', '—', '—']];

        // impact table rows (planned+reported by name)
        $plannedImpact = $dataPack['impact_indicators_planned'] ?? [];
        $reportedImpact = $dataPack['impact_report_indicators'] ?? [];
        $reportedImpactByName = [];
        foreach ($reportedImpact as $r) {
            $name = strtolower(trim((string)($r['name'] ?? '')));
            if ($name && !isset($reportedImpactByName[$name])) $reportedImpactByName[$name] = $r; // latest due to sort
        }

        $rowsImpact = [];
        foreach ($plannedImpact as $pi) {
            $key = strtolower(trim((string)($pi['indicator'] ?? '')));
            $rep = $reportedImpactByName[$key] ?? null;

            $rowsImpact[] = [
                $pi['indicator'] ?? '—',
                $pi['baseline'] ?? '—',
                $pi['target_year'] ?? '—',
                $pi['target_value'] ?? '—',
                $rep['reported_value'] ?? 'Data not available for this period.',
                $rep['progress'] ?? 'Data not available for this period.',
                $rep ? ('Reported on ' . ($rep['report_date'] ?? '—')) : 'Data not available for this period.',
            ];
        }
        if (empty($rowsImpact)) $rowsImpact = [['Data not available for this period.', '—', '—', '—', '—', '—', '—']];

        // outcome indicator rows (planned+reported by name)
        $plannedOutcome = $dataPack['objective_indicators_planned'] ?? [];
        $reportedOutcome = $dataPack['outcome_report_indicators'] ?? [];
        $reportedOutcomeByName = [];
        foreach ($reportedOutcome as $r) {
            $name = strtolower(trim((string)($r['name'] ?? '')));
            if ($name && !isset($reportedOutcomeByName[$name])) $reportedOutcomeByName[$name] = $r;
        }

        $rowsOutcome = [];
        foreach ($plannedOutcome as $oi) {
            $key = strtolower(trim((string)($oi['indicator'] ?? '')));
            $rep = $reportedOutcomeByName[$key] ?? null;

            $rowsOutcome[] = [
                $oi['indicator'] ?? '—',
                $oi['baseline'] ?? '—',
                $oi['target_year'] ?? '—',
                $oi['target_value'] ?? '—',
                $rep['reported_value'] ?? 'Data not available for this period.',
                $rep['progress'] ?? 'Data not available for this period.',
                $rep ? ('Reported on ' . ($rep['report_date'] ?? '—')) : 'Data not available for this period.',
            ];
        }
        if (empty($rowsOutcome)) $rowsOutcome = [['Data not available for this period.', '—', '—', '—', '—', '—', '—']];

        // donor mapping rows
        $rowsDonorMapping = [];
        foreach (($dataPack['activities'] ?? []) as $a) {
            $donorCodes = array_values(array_filter(array_map(fn($d) => $d['donor_code'] ?? '', $a['donors'] ?? [])));
            $rowsDonorMapping[] = [
                $a['activity_name'] ?: '—',
                $a['project'] ?: '—',
                $a['status'] ?: '—',
                $latestNotes[(int)$a['id']] ?? 'Data not available for this period.',
                $donorCodes ? implode(', ', $donorCodes) : '—',
            ];
        }
        if (empty($rowsDonorMapping)) $rowsDonorMapping = [['Data not available for this period.', '—', '—', '—', '—']];

        // finance attachment rows
        $rowsFinance = [];
        foreach (($dataPack['financial_statements'] ?? []) as $f) {
            $rowsFinance[] = [
                (string)($f['attachment'] ?? '—'),
                (string)($f['created_at'] ?? '—'),
            ];
        }
        if (empty($rowsFinance)) $rowsFinance = [['No finance file uploaded.', '—']];

        // Annual summary rows by program
        $rowsAnnual = [];
        if (!empty($dataPack['activities'])) {
            $byProgram = [];
            foreach ($dataPack['activities'] as $a) {
                $p = $a['program'] ?: '—';
                $byProgram[$p]['count'] = ($byProgram[$p]['count'] ?? 0) + 1;

                $donorCodes = array_values(array_filter(array_map(fn($d) => $d['donor_code'] ?? '', $a['donors'] ?? [])));
                foreach ($donorCodes as $dc) $byProgram[$p]['donors'][$dc] = true;

                $note = $latestNotes[(int)$a['id']] ?? null;
                if ($note) $byProgram[$p]['highlights'][] = $note;
            }

            foreach ($byProgram as $pName => $info) {
                $donorList = !empty($info['donors']) ? implode(', ', array_keys($info['donors'])) : '—';
                $highlight = !empty($info['highlights']) ? (string)($info['highlights'][0]) : 'Data not available for this period.';
                $rowsAnnual[] = [$pName, (string)($info['count'] ?? 0), $highlight, $donorList];
            }
        }
        if (empty($rowsAnnual)) $rowsAnnual = [['Data not available for this period.', '0', '—', '—']];

        // Walk schema and inject by matching columns
        $walk = function (&$node) use (&$walk, $kpis, $rowsOutputs, $rowsActivities, $rowsFinance, $challengeItems, $lessonItems, $partners, $rowsImpact, $rowsOutcome, $rowsDonorMapping, $rowsAnnual) {
            if (!is_array($node)) return;

            if (($node['type'] ?? '') === 'table') {
                $cols = array_map(fn($c) => strtolower(trim((string)$c)), $node['columns'] ?? []);

                // Impact / Outcome tables
                if (in_array('impact indicator', $cols, true) && in_array('target value', $cols, true)) {
                    $node['rows'] = $rowsImpact;
                }
                if (in_array('outcome indicator', $cols, true) && in_array('target value', $cols, true)) {
                    $node['rows'] = $rowsOutcome;
                }

                // Outputs
                if (in_array('output', $cols, true) && in_array('evidence/notes', $cols, true)) {
                    $node['rows'] = $rowsOutputs;
                }

                // Program/Project activities
                if (in_array('activity', $cols, true) && in_array('status', $cols, true) && (in_array('donors', $cols, true) || in_array('supported by (donors)', $cols, true))) {
                    // donor mapping vs normal activities
                    if (in_array('supported by (donors)', $cols, true)) $node['rows'] = $rowsDonorMapping;
                    else $node['rows'] = $rowsActivities;
                }

                // Finance attachment table
                if (in_array('attachment', $cols, true) && in_array('uploaded at', $cols, true)) {
                    $node['rows'] = $rowsFinance;
                }

                // Annual program summary table
                if (in_array('program', $cols, true) && in_array('activities', $cols, true) && in_array('donors', $cols, true)) {
                    $node['rows'] = $rowsAnnual;
                }
            }

            if (($node['type'] ?? '') === 'kpis') {
                $node['items'] = $kpis ?: [['label' => 'KPI', 'value' => 'Data not available for this period.']];
            }

            if (($node['type'] ?? '') === 'subsection') {
                $t = strtolower((string)($node['title'] ?? ''));
                if (str_contains($t, 'challenges')) {
                    foreach (($node['blocks'] ?? []) as &$b) {
                        if (($b['type'] ?? '') === 'bullets') $b['items'] = $challengeItems;
                    }
                }
                if (str_contains($t, 'lessons')) {
                    foreach (($node['blocks'] ?? []) as &$b) {
                        if (($b['type'] ?? '') === 'bullets') $b['items'] = $lessonItems;
                    }
                }
            }

            if (($node['key'] ?? '') === 'funding_partners') {
                foreach (($node['content'] ?? []) as &$b) {
                    if (($b['type'] ?? '') === 'bullets') $b['items'] = $partners;
                }
            }

            foreach (['sections', 'content', 'blocks'] as $k) {
                if (!empty($node[$k]) && is_array($node[$k])) {
                    foreach ($node[$k] as &$child) $walk($child);
                }
            }
        };

        $walk($schema);

        return $schema;
    }

    /* =========================
     * PROMPT
     * ========================= */

    private function professionalSystemPrompt(?string $templatePrompt): string
    {
        $base = trim((string)$templatePrompt);

        $extra = <<<TXT
        You are generating a PROFESSIONAL NGO REPORT in a rich, modern format.

        ABSOLUTE RULES (must follow):
        1) Output MUST be a single valid JSON object only. No markdown. No extra text.
        2) Follow the provided schema EXACTLY:
        - Keep ALL sections/subsections in the same order.
        - DO NOT remove keys.
        - DO NOT rename titles.
        3) Use ONLY the provided data pack as factual sources. Never invent numbers, budgets, or organizations.
        4) Missing info handling: For any missing narrative field, write exactly: "Data not available for this period."
        
        CRITICAL MEDIA RULES:
        5) IMAGES: Look at the `progress_reports` array. If ANY item has a `media_url` OR items inside `attached_images`, you MUST insert an image block into the nearest relevant narrative section (like Activities or Achievements).
        6) Use EXACTLY this block format for images:
           {"type": "image", "url": "THE_ABSOLUTE_URL_HERE", "caption": "Activity photo"}
        7) CHARTS: You can visualize financial data, KPIs, or personnel data. Use this block format:
           {"type": "chart", "chart_type": "bar", "title": "Chart Title", "x_key": "name", "y_keys": ["value"], "data": [{"name": "Item 1", "value": 10}]}

        Return ONLY JSON. No explanations.
        TXT;

        return $base ? ($base . "\n\n" . $extra) : $extra;
    }

    /* =========================
     * AUTH + JSON HELPER
     * ========================= */

    private function authorizeReport(Report $report): void
    {
        abort_unless($report->user_id === Auth::id(), 403);
    }

    private function extractJsonObject(string $text): ?string
    {
        $start = strpos($text, '{');
        $end = strrpos($text, '}');
        if ($start === false || $end === false || $end <= $start) return null;
        return substr($text, $start, $end - $start + 1);
    }
}