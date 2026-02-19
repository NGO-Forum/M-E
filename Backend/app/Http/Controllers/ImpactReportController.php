<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use App\Models\ImpactReport;
use App\Models\Project;
use App\Models\Program;

class ImpactReportController extends Controller
{
    /* ===================================================
       INDEX
    =================================================== */
    public function index()
    {
        $user = auth()->user();

        return ImpactReport::with([
            'impactIndicators',
            'outcomeIndicators',
            'outcomeTargets',
            'project',
            'program',
            'user'
        ])
            ->latest()
            ->get();
    }

    /* ===================================================
       STORE
    =================================================== */
    public function store(Request $request)
    {
        $this->authorize('create', ImpactReport::class);

        $data = $this->validateData($request);

        return DB::transaction(function () use ($data) {

            $project = Project::where('project_code', $data['projectCode'])->firstOrFail();
            $program = Program::where('name', $data['program'])->firstOrFail();

            $report = ImpactReport::create([
                'user_id'    => auth()->id(),
                'project_id' => $project->id,
                'program_id' => $program->id,
            ]);

            $this->saveImpactIndicators($report, $project->id, $data['impactIndicators']);
            $this->saveOutcomeIndicators($report, $project->id, $data['outcomeIndicators']);

            foreach ($data['outcomeTargets'] as $row) {
                $report->outcomeTargets()->create($row);
            }

            return response()->json([
                'message' => 'Impact report created successfully'
            ], 201);
        });
    }

    /* ===================================================
       SHOW
    =================================================== */
    public function show(ImpactReport $impactReport)
    {
        return $impactReport->load([
            'impactIndicators',
            'outcomeIndicators',
            'outcomeTargets',
            'project',
            'program',
            'user'
        ]);
    }

    /* ===================================================
       UPDATE
    =================================================== */
    public function update(Request $request, ImpactReport $impactReport)
    {
        $this->authorize('update', $impactReport);

        $data = $this->validateData($request);

        return DB::transaction(function () use ($impactReport, $data) {

            $project = $impactReport->project;

            // Remove old children
            $impactReport->impactIndicators()->delete();
            $impactReport->outcomeIndicators()->delete();
            $impactReport->outcomeTargets()->delete();

            $this->saveImpactIndicators($impactReport, $project->id, $data['impactIndicators']);
            $this->saveOutcomeIndicators($impactReport, $project->id, $data['outcomeIndicators']);

            foreach ($data['outcomeTargets'] as $row) {
                $impactReport->outcomeTargets()->create($row);
            }

            return response()->json([
                'message' => 'Impact report updated successfully'
            ]);
        });
    }

    /* ===================================================
       DELETE
    =================================================== */
    public function destroy(ImpactReport $impactReport)
    {
        $this->authorize('delete', $impactReport);

        $impactReport->delete();

        return response()->json([
            'message' => 'Impact report deleted successfully'
        ]);
    }

    /* ===================================================
       PRIVATE HELPERS
    =================================================== */

    private function validateData(Request $request): array
    {
        return $request->validate([
            'program'     => 'required|exists:programs,name',
            'projectCode' => 'required|exists:projects,project_code',

            'impactIndicators' => 'required|array|min:1',
            'impactIndicators.*.name'  => 'required|string',
            'impactIndicators.*.reported_value' => 'nullable|numeric',
            'impactIndicators.*.year'  => 'required|string',

            'outcomeIndicators' => 'required|array|min:1',
            'outcomeIndicators.*.name'  => 'required|string',
            'outcomeIndicators.*.reported_value' => 'nullable|numeric',
            'outcomeIndicators.*.year'  => 'required|string',

            'outcomeTargets' => 'required|array|min:1',
            'outcomeTargets.*.description' => 'required|string',
        ]);
    }

    private function saveImpactIndicators($report, $projectId, $rows)
    {
        foreach ($rows as $row) {

            $target = DB::table('impact_indicators')
                ->where('project_id', $projectId)
                ->where('target_year', $row['year'])
                ->value('target_value');

            $reported = $row['reported_value'] ?? null;

            $progress = $this->calculateProgress($reported, $target);

            $report->impactIndicators()->create([
                'name'           => $row['name'],
                'year'           => $row['year'],
                'reported_value' => $reported,
                'progress'       => $progress,
            ]);
        }
    }


    private function saveOutcomeIndicators($report, $projectId, $rows)
    {
        foreach ($rows as $row) {

            $target = DB::table('objective_indicators')
                ->join('objectives', 'objectives.id', '=', 'objective_indicators.objective_id')
                ->where('objectives.project_id', $projectId)
                ->where('objective_indicators.target_year', $row['year'])
                ->value('objective_indicators.target_value');

            $reported = $row['reported_value'] ?? null;

            $progress = $this->calculateProgress($reported, $target);

            $report->outcomeIndicators()->create([
                'name'           => $row['name'],
                'year'           => $row['year'],
                'reported_value' => $reported,
                'progress'       => $progress,
            ]);
        }
    }


    private function calculateProgress($reported, $target): int
    {
        if (!$target || $target <= 0 || $reported === null) {
            return 0;
        }

        return min(100, round(($reported / $target) * 100));
    }
}
