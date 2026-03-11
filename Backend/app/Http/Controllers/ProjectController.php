<?php

namespace App\Http\Controllers;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use App\Models\Project;
use App\Models\Program;
use App\Models\ImpactIndicator;
use App\Models\ObjectiveIndicator;

class ProjectController extends Controller
{

    /* =========================
   GET ALL PROJECTS
=========================*/
    public function index()
    {
        return response()->json(
            Project::with([
                'programs',
                'impactIndicators',
                'objectives.indicators',
                'files'
            ])->latest()->get()
        );
    }

    /* =========================
   STORE PROJECT
=========================*/
    public function store(Request $request)
    {
        // Decode JSON arrays
        $request->merge([
            'program' => json_decode($request->program ?? '[]', true),
            'impactIndicators' => json_decode($request->impactIndicators ?? '[]', true),
            'objectives' => json_decode($request->objectives ?? '[]', true)
        ]);


        // Validate
        $validated = $request->validate([
            'projectCode' => 'required|string|max:255',
            'projectName' => 'required|string|max:255',
            'projectGoal' => 'required|string',
            'projectStart' => 'required|date',
            'projectEnd' => 'required|date',

            'hasExtension' => 'boolean',
            'extensionStart' => 'nullable|date',
            'extensionEnd' => 'nullable|date',

            'program' => 'nullable|array',
            'program.*' => 'string',

            'impactIndicators' => 'nullable|array',
            'impactIndicators.*.indicator' => 'nullable|string',

            'objectives' => 'nullable|array',
            'objectives.*.outcome' => 'nullable|string',

            'projectFile' => 'nullable',
            'projectFile.*' => 'nullable|file|max:51200'
        ]);

        DB::beginTransaction();

        try {

            // Create project
            $project = Project::create([
                'project_code' => $validated['projectCode'],
                'project_name' => $validated['projectName'],
                'project_goal' => $validated['projectGoal'],
                'project_start' => $validated['projectStart'],
                'project_end' => $validated['projectEnd'],
                'has_extension' => $request->hasExtension ?? false,
                'extension_start' => $request->extensionStart,
                'extension_end' => $request->extensionEnd
            ]);

            // Programs (sync)
            $programIds = [];
            foreach ($request->program as $p) {
                $program = Program::firstOrCreate(['name' => $p]);
                $programIds[] = $program->id;
            }
            $project->programs()->sync($programIds);

            // Impact Indicators
            foreach ($request->impactIndicators as $row) {
                $project->impactIndicators()->create([
                    'indicator' => $row['indicator'] ?? null,
                    'baseline' => $row['baseline'] ?? null,
                    'target_year' => $row['targetYear'] ?? null,
                    'target_value' => $row['targetValue'] ?? null,
                ]);
            }


            // Objectives + indicators
            foreach ($request->objectives as $obj) {

                $objective = $project->objectives()->create([
                    'outcome' => $obj['outcome']
                ]);

                foreach ($obj['indicators'] ?? [] as $ind) {
                    $objective->indicators()->create([
                        'indicator' => $ind['indicator'] ?? null,
                        'baseline' => $ind['baseline'] ?? null,
                        'target_year' => $ind['targetYear'] ?? null,
                        'target_value' => $ind['targetValue'] ?? null,
                    ]);
                }
            }

            // Files
            if ($request->hasFile('projectFile')) {
                $files = $request->file('projectFile');
                if (!is_array($files)) $files = [$files];

                foreach ($files as $file) {
                    $path = $file->store('projects', 'public');
                    $project->files()->create(['file_path' => $path]);
                }
            }

            DB::commit();

            return response()->json([
                'message' => 'Project created successfully',
                'id' => $project->id
            ], 201);
        } catch (\Exception $e) {
            DB::rollBack();
            return response()->json([
                'error' => 'Failed to create project',
                'details' => $e->getMessage()
            ], 500);
        }
    }

    /* =========================
   SHOW SINGLE PROJECT
=========================*/
    public function show($id)
    {
        return response()->json(
            Project::with([
                'programs',
                'impactIndicators',
                'objectives.indicators',
                'files'
            ])->findOrFail($id)
        );
    }

    /* =========================
   UPDATE PROJECT
=========================*/
    public function update(Request $request, $id)
    {
        $project = Project::findOrFail($id);

        $request->merge([
            'program' => json_decode($request->program, true) ?? [],
            'impactIndicators' => json_decode($request->impactIndicators, true) ?? [],
            'objectives' => json_decode($request->objectives, true) ?? []
        ]);

        // ✅ Validate update too
        $request->validate([
            'projectCode' => 'required|string|max:255|unique:projects,project_code,' . $project->id,
            'projectName' => 'required|string|max:255',
            'projectGoal' => 'required|string',
            'projectStart' => 'required|date',
            'projectEnd' => 'required|date',

            'hasExtension' => 'nullable|boolean',
            'extensionStart' => 'nullable|date',
            'extensionEnd' => 'nullable|date',

            'projectFile' => 'nullable',
            'projectFile.*' => 'nullable|file|mimes:pdf,doc,docx|max:51200',
        ]);

        DB::beginTransaction();

        try {

            // Update project
            $project->update([
                'project_code' => $request->projectCode,
                'project_name' => $request->projectName,
                'project_goal' => $request->projectGoal,
                'project_start' => $request->projectStart,
                'project_end' => $request->projectEnd,
                'has_extension' => $request->hasExtension,
                'extension_start' => $request->extensionStart,
                'extension_end' => $request->extensionEnd
            ]);

            // Programs
            $programIds = [];
            foreach ($request->program as $p) {
                $programIds[] = Program::firstOrCreate(['name' => $p])->id;
            }
            $project->programs()->sync($programIds);

            // Reset children
            $project->impactIndicators()->delete();
            $project->objectives()->delete();

            // Reinsert impact indicators
            foreach ($request->impactIndicators as $row) {
                $project->impactIndicators()->create([
                    'indicator'     => $row['indicator'] ?? null,
                    'baseline'      => $row['baseline'] ?? null,
                    'target_year'   => $row['targetYear'] ?? null,
                    'target_value'  => $row['targetValue'] ?? null,
                ]);
            }

            // Reinsert objectives
            foreach ($request->objectives as $obj) {
                $objective = $project->objectives()->create([
                    'outcome' => $obj['outcome']
                ]);

                foreach ($obj['indicators'] ?? [] as $ind) {
                    $objective->indicators()->create([
                        'indicator'     => $ind['indicator'] ?? null,
                        'baseline'      => $ind['baseline'] ?? null,
                        'target_year'   => $ind['targetYear'] ?? null,
                        'target_value'  => $ind['targetValue'] ?? null,
                    ]);
                }
            }

            // ✅ Add new files (does NOT delete old files)
            if ($request->hasFile('projectFile')) {
                $files = $request->file('projectFile');
                if (!is_array($files)) $files = [$files];

                foreach ($files as $file) {
                    $path = $file->store('projects', 'public');
                    $project->files()->create(['file_path' => $path]);
                }
            }

            DB::commit();

            return response()->json(['message' => 'Project updated']);
        } catch (\Exception $e) {
            DB::rollBack();
            return response()->json(['error' => $e->getMessage()], 500);
        }
    }

    /* =========================
   DELETE PROJECT
=========================*/
    public function destroy($id)
    {
        Project::findOrFail($id)->delete();
        return response()->json(['message' => 'Project deleted']);
    }


    public function impactIndicators(Project $project)
    {
        return $project->impactIndicators()
            ->select('indicator', 'target_year', 'target_value')
            ->orderBy('target_year')
            ->get();
    }

    public function objectiveIndicators(Project $project)
    {
        return DB::table('objective_indicators')
            ->join('objectives', 'objective_indicators.objective_id', '=', 'objectives.id')
            ->where('objectives.project_id', $project->id)
            ->select(
                'objective_indicators.indicator',
                'objective_indicators.target_year',
                'objective_indicators.target_value'
            )
            ->orderBy('objective_indicators.target_year')
            ->get();
    }

    public function indicators($projectCode)
    {
        $project = Project::where('project_code', $projectCode)->firstOrFail();

        $impact = ImpactIndicator::where('project_id', $project->id)->get();

        $outcome = ObjectiveIndicator::whereHas('objective', function ($q) use ($project) {
            $q->where('project_id', $project->id);
        })->get();

        return response()->json([
            'impact' => $impact,
            'outcome' => $outcome,
        ]);
    }


    public function years()
    {
        $rows = DB::table('projects')
            ->select('project_start', 'project_end', 'has_extension', 'extension_start', 'extension_end')
            ->whereNotNull('project_start')
            ->whereNotNull('project_end')
            ->get();

        $years = [];

        foreach ($rows as $p) {
            // main period
            $startY = (int) date('Y', strtotime($p->project_start));
            $endY   = (int) date('Y', strtotime($p->project_end));

            for ($y = $startY; $y <= $endY; $y++) $years[$y] = true;

            // extension period (optional)
            if (
                (int)($p->has_extension ?? 0) === 1 &&
                !empty($p->extension_start) &&
                !empty($p->extension_end)
            ) {
                $extStartY = (int) date('Y', strtotime($p->extension_start));
                $extEndY   = (int) date('Y', strtotime($p->extension_end));

                for ($y = $extStartY; $y <= $extEndY; $y++) $years[$y] = true;
            }
        }

        $list = array_keys($years);
        rsort($list); // DESC

        return response()->json($list);
    }
}
