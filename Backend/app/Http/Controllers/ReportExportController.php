<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Carbon\Carbon;

use Barryvdh\DomPDF\Facade\Pdf;
use Maatwebsite\Excel\Facades\Excel;
use PhpOffice\PhpWord\PhpWord;
use PhpOffice\PhpWord\IOFactory;

use App\Exports\CustomReportExport;

// TODO: change model names to your real ones
use App\Models\Activity;

class ReportExportController extends Controller
{
    private function validateFilters(Request $request): array
    {
        return $request->validate([
            'scope' => 'required|in:all,project,donor',
            'project_id' => 'nullable|string',
            'donor_id' => 'nullable|string',
            'date_from' => 'nullable|date',
            'date_to' => 'nullable|date',
            'sector' => 'nullable|string|max:255',
            'format' => 'required|in:summary,detailed',
            'sections' => 'nullable|array',
            'sections.*' => 'boolean',
        ]);
    }

    private function buildReportData(array $f): array
    {
        // ✅ Example query (adapt to your schema)
        $q = Activity::query()
            ->with(['project', 'program', 'progressReports', 'yearlyTargets']);

        // scope filters
        if ($f['scope'] === 'project' && !empty($f['project_id']) && $f['project_id'] !== 'all') {
            $q->where('project_id', $f['project_id']);
        }

        if ($f['scope'] === 'donor' && !empty($f['donor_id']) && $f['donor_id'] !== 'all') {
            // example: if Activity has donor_id
            $q->where('donor_id', $f['donor_id']);
        }

        if (!empty($f['sector'])) {
            // example: sector field on program or activity, adapt
            $q->whereHas('program', fn($qq) => $qq->where('name', 'like', '%'.$f['sector'].'%'));
        }

        // date filter (progressReports by report_date)
        if (!empty($f['date_from']) || !empty($f['date_to'])) {
            $from = !empty($f['date_from']) ? Carbon::parse($f['date_from'])->startOfDay() : null;
            $to   = !empty($f['date_to']) ? Carbon::parse($f['date_to'])->endOfDay() : null;

            $q->whereHas('progressReports', function ($qq) use ($from, $to) {
                if ($from) $qq->whereDate('report_date', '>=', $from);
                if ($to)   $qq->whereDate('report_date', '<=', $to);
            });
        }

        $activities = $q->get();

        // ✅ Prepare a clean array for export
        $rows = $activities->map(function ($a) {
            $planned = optional($a->yearlyTargets->first())->target ?? 0;
            $achieved = $a->progressReports->count();
            $percent = $planned > 0 ? round(($achieved / $planned) * 100) : 0;

            return [
                'Project Code'   => $a->project->project_code ?? '-',
                'Activity Code'  => $a->activity_code ?? '-',
                'Program'        => $a->program->name ?? '-',
                'Planned'        => (int) $planned,
                'Achieved'       => (int) $achieved,
                'Progress %'     => (int) $percent,
            ];
        })->values()->all();

        return [
            'meta' => [
                'scope' => $f['scope'],
                'format' => $f['format'],
                'date_from' => $f['date_from'] ?? null,
                'date_to' => $f['date_to'] ?? null,
                'sector' => $f['sector'] ?? null,
                'generated_at' => now()->toDateTimeString(),
            ],
            'rows' => $rows,
            'counts' => [
                'total' => count($rows),
            ],
            'sections' => $f['sections'] ?? [],
        ];
    }

    public function exportPdf(Request $request)
    {
        $filters = $this->validateFilters($request);
        $data = $this->buildReportData($filters);

        // resources/views/reports/custom_pdf.blade.php
        $pdf = Pdf::loadView('reports.custom_pdf', $data)
            ->setPaper('a4', 'portrait');

        $file = 'custom-report-' . now()->format('Ymd-His') . '.pdf';
        return $pdf->download($file);
    }

    public function exportExcel(Request $request)
    {
        $filters = $this->validateFilters($request);
        $data = $this->buildReportData($filters);

        $file = 'custom-report-' . now()->format('Ymd-His') . '.xlsx';
        return Excel::download(new CustomReportExport($data), $file);
    }

    public function exportWord(Request $request)
    {
        $filters = $this->validateFilters($request);
        $data = $this->buildReportData($filters);

        $phpWord = new PhpWord();
        $section = $phpWord->addSection();

        $section->addText('Summary Report', ['bold' => true, 'size' => 18]);
        $section->addText('Generated: ' . $data['meta']['generated_at']);
        $section->addText(' ');

        $section->addText('Programme Details', ['bold' => true, 'size' => 12]);
        $section->addText('Scope: ' . $data['meta']['scope']);
        $section->addText('Sector: ' . ($data['meta']['sector'] ?? 'Not specified'));
        $section->addText('Date: ' . ($data['meta']['date_from'] ?? '—') . ' to ' . ($data['meta']['date_to'] ?? '—'));
        $section->addText(' ');

        $section->addText('Records: ' . $data['counts']['total'], ['bold' => true]);

        // Table
        $table = $section->addTable(['borderSize' => 6, 'cellMargin' => 80]);
        $headers = array_keys($data['rows'][0] ?? ['No Data' => '']);
        $table->addRow();
        foreach ($headers as $h) $table->addCell(2500)->addText($h, ['bold' => true]);

        foreach ($data['rows'] as $r) {
            $table->addRow();
            foreach ($headers as $h) $table->addCell(2500)->addText((string)($r[$h] ?? ''));
        }

        // Save to temp then download
        $name = 'custom-report-' . now()->format('Ymd-His') . '.docx';
        $path = storage_path('app/tmp/'. $name);
        if (!is_dir(dirname($path))) mkdir(dirname($path), 0777, true);

        $writer = IOFactory::createWriter($phpWord, 'Word2007');
        $writer->save($path);

        return response()->download($path, $name)->deleteFileAfterSend(true);
    }
}