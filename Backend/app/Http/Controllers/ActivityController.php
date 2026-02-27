<?php

namespace App\Http\Controllers;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreActivityRequest;
use App\Http\Requests\UpdateActivityRequest;
use App\Models\Activity;
use App\Models\ActivityYearlyTarget;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Auth;

class ActivityController extends Controller
{
    public function index()
    {
        return Activity::with(['program', 'project', 'donors', 'targets', 'yearlyTargets'])->get();
    }

    public function store(StoreActivityRequest $request)
    {
        DB::transaction(function () use ($request) {
            $activity = Activity::create([
                'user_id'        => Auth::id(),
                'program_id' => $request->program_id,
                'project_id' => $request->project_id,
                'activity_code' => $request->activityCode,
                'budget_code' => $request->budgetCode,
                'project_goal' => $request->projectGoal,
                'start_date' => $request->start,
                'end_date' => $request->end,
                'planned_budget' => $request->planned,
                'annual_budget' => $request->annual,
                'component' => $request->component,
            ]);

            $activity->donors()->createMany(
                collect($request->donors ?? [])->map(fn($d) => [
                    'donor_code' => $d['code'],   // 👈 mapping
                    'amount'     => $d['amount'],
                ])->toArray()
            );

            $activity->targets()->createMany($request->targets ?? []);
            $activity->yearlyTargets()->createMany($request->yearlyTargets ?? []);
        });

        return response()->json(['message' => 'Created'], 201);
    }

    public function show(Activity $activity)
    {
        return $activity->load(['program', 'project', 'donors', 'targets', 'yearlyTargets']);
    }

    public function update(UpdateActivityRequest $request, Activity $activity)
    {
        $this->authorize('update', $activity);

        DB::transaction(function () use ($request, $activity) {

            $activity->update([
                'program_id'   => $request->program_id,
                'project_id'   => $request->project_id,
                'project_goal' => $request->projectGoal,
                'start_date'   => $request->start,
                'end_date'     => $request->end,
                'component'    => $request->component,
            ]);

            $activity->donors()->delete();
            $activity->targets()->delete();
            $activity->yearlyTargets()->delete();

            $activity->donors()->createMany(
                collect($request->donors ?? [])->map(fn($d) => [
                    'donor_code' => $d['code'],   // 👈 mapping
                    'amount'     => $d['amount'],
                ])->toArray()
            );

            $activity->targets()->createMany($request->targets ?? []);
            $activity->yearlyTargets()->createMany($request->yearlyTargets ?? []);
        });

        return response()->json(['message' => 'Updated']);
    }


    public function destroy(Activity $activity)
    {
        $this->authorize('delete', $activity);

        $activity->delete();
        return response()->json(['message' => 'Deleted']);
    }


    public function indicators($year)
    {
        $activities = Activity::query()
            ->with([
                'project:id,project_code',
                'program:id,name',
                'yearlyTargets' => fn($q) => $q->where('year', $year),
                'progressReports' => fn($q) => $q->whereYear('report_date', $year),
            ])
            ->where(function ($q) use ($year) {
                $q->whereHas('yearlyTargets', fn($t) => $t->where('year', $year))
                    ->orWhereHas('progressReports', fn($r) => $r->whereYear('report_date', $year));
            })
            ->get()
            ->map(function ($activity) use ($year) {
                // yearlyTargets already filtered by year
                $targets = $activity->yearlyTargets->values();

                if ($targets->isEmpty()) {
                    $targets = collect([(object)['year' => $year, 'target' => 0]]);
                }

                return [
                    'id' => $activity->id,
                    'activity_code' => $activity->activity_code,
                    'program' => $activity->program,
                    'project' => $activity->project,
                    'yearly_targets' => $targets,
                    'progress_reports' => $activity->progressReports->values(), // already filtered
                ];
            });

        return response()->json($activities);
    }

    public function getYears()
    {
        // Get unique years, sorted newest to oldest
        $years = ActivityYearlyTarget::distinct()
            ->orderBy('year', 'desc')
            ->pluck('year');

        return response()->json($years);
    }

    
}
