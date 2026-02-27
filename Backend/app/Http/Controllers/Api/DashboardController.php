<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class DashboardController extends Controller
{
    public function me(Request $request)
    {
        $year = (int) $request->query('year', date('Y'));

        $start = "{$year}-01-01";
        $end   = "{$year}-12-31";

        // =====================================================
        // 1) TARGET YEAR ACTIVITIES (from activity_yearly_targets)
        // =====================================================
        $activityIds = DB::table('activity_yearly_targets')
            ->where('year', $year)
            ->distinct()
            ->pluck('activity_id');

        $totalActivities = $activityIds->count();

        // =====================================================
        // 2) DONORS (activity_donors + progress_donors)
        //    filtered to target-year activities, and reports in year
        // =====================================================
        $donorCodesQuery = DB::query()->fromSub(function ($q) use ($activityIds, $start, $end) {

            // donors linked to activities (target-year activities)
            $q->select('ad.donor_code')
                ->from('activity_donors as ad')
                ->whereIn('ad.activity_id', $activityIds);

            // donors linked to progress reports in the selected year (target-year activities)
            $q->union(
                DB::table('progress_donors as pd')
                    ->join('progress_reports as pr', 'pr.id', '=', 'pd.progress_report_id')
                    ->whereBetween('pr.report_date', [$start, $end])
                    ->whereIn('pr.activity_id', $activityIds)
                    ->select('pd.donor_code')
            );
        }, 'x');

        $totalDonors = $donorCodesQuery->distinct()->count('donor_code');

        // =====================================================
        // 3) PROJECTS (overlap target year)
        // =====================================================
        $totalProjects = DB::table('projects')
            ->whereDate('project_start', '<=', $end)
            ->whereDate('project_end', '>=', $start)
            ->count();

        // =====================================================
        // 4) REPORTS COUNT (progress_reports ONLY)
        //    reports in the selected year for target-year activities
        // =====================================================
        $totalReports = DB::table('progress_reports')
            ->whereBetween('report_date', [$start, $end])
            ->whereIn('activity_id', $activityIds)
            ->count();

        // =====================================================
        // 5) STATUS COUNTS (activities by target-year ids)
        // =====================================================
        $statuses = DB::table('activities')
            ->whereIn('id', $activityIds)
            ->selectRaw('LOWER(status) as status, COUNT(*) as total')
            ->groupByRaw('LOWER(status)')
            ->pluck('total', 'status');

        $completed  = (int) ($statuses['completed'] ?? 0);
        $inProgress = (int) (($statuses['in progress'] ?? 0) + ($statuses['in_progress'] ?? 0));
        $planed    = (int) ($statuses['planed'] ?? 0);

        // =====================================================
        // 6) MONTHLY COMPLETION TREND (completed reports per month)
        //    distinct activity_id to avoid double count in same month
        // =====================================================
        $rows = DB::table('progress_reports')
            ->selectRaw('
                MONTH(report_date) as m,
                COUNT(DISTINCT activity_id) as total,
                COUNT(DISTINCT CASE WHEN LOWER(status) = "completed" THEN activity_id END) as completed
            ')
            ->whereBetween('report_date', [$start, $end])
            ->whereIn('activity_id', $activityIds)
            ->whereNotNull('activity_id')
            ->groupBy('m')
            ->orderBy('m')
            ->get();

        $monthlyProgress = [];
        for ($m = 1; $m <= 12; $m++) {
            $r = $rows->firstWhere('m', $m);
            $monthlyProgress[] = [
                'month' => date('M', mktime(0, 0, 0, $m, 1)),
                'completed' => (int) ($r->completed ?? 0),
                'total' => (int) ($r->total ?? 0),
            ];
        }

        return response()->json([
            'year' => $year,
            'totalDonors' => (int) $totalDonors,
            'totalProjects' => (int) $totalProjects,
            'totalActivities' => (int) $totalActivities,
            'totalReports' => (int) $totalReports,
            'completed' => (int) $completed,
            'inProgress' => (int) $inProgress,
            'planed' => (int) $planed,
            'monthlyProgress' => $monthlyProgress,
        ]);
    }

    // optional
    public function strategic()
    {
        return response()->json([
            'timeFrame' => 'Q1 2024 – Q4 2025',
            'pillars' => [],
            'activities' => ['total' => 0, 'completed' => 0, 'inProgress' => 0, 'delayed' => 0],
            'indicators' => ['total' => 0, 'achieved' => 0, 'onTrack' => 0, 'offTrack' => 0],
            'beneficiaries' => ['target' => 0, 'reached' => 0, 'female' => 0, 'youth' => 0],
            'dataQuality' => ['complete' => 0, 'timely' => 0, 'verified' => 0],
        ]);
    }

    // Year dropdown from TARGET YEAR
    public function years()
    {
        $years = DB::table('activity_yearly_targets')
            ->select('year')
            ->distinct()
            ->orderBy('year', 'desc')
            ->pluck('year');

        return response()->json($years);
    }
}
