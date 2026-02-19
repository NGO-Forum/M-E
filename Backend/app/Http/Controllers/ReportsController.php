<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class ReportsController extends Controller
{
    public function beneficiaries(Request $request)
    {
        $year = $request->query('year');            // optional
        $programId = $request->query('program_id'); // optional
        $donorCode = $request->query('donor_code'); // optional (from progress_donors.donor_code)

        // =========================
        // 1) Summary
        // =========================
        $summary = DB::table('progress_reports')
            ->join('progress_attendances', 'progress_attendances.progress_report_id', '=', 'progress_reports.id')
            ->join('activities', 'activities.id', '=', 'progress_reports.activity_id')
            ->when($year, fn($q) => $q->whereYear('progress_reports.report_date', $year))
            ->when($programId, fn($q) => $q->where('activities.program_id', $programId))
            ->when($donorCode, function ($q) use ($donorCode) {
                $q->whereExists(function ($sub) use ($donorCode) {
                    $sub->select(DB::raw(1))
                        ->from('progress_donors')
                        ->whereColumn('progress_donors.progress_report_id', 'progress_reports.id')
                        ->where('progress_donors.donor_code', $donorCode);
                });
            })
            ->selectRaw('
            COALESCE(SUM(progress_attendances.male),0) as male,
            COALESCE(SUM(progress_attendances.female),0) as female,
            COALESCE(SUM(progress_attendances.other),0) as other,

            COALESCE(SUM(progress_attendances.lgbtqia),0) as lgbtqia,
            COALESCE(SUM(progress_attendances.indigenous),0) as indigenous,
            COALESCE(SUM(progress_attendances.pwd),0) as pwd,
            COALESCE(SUM(progress_attendances.monks),0) as monks,
            COALESCE(SUM(progress_attendances.youth),0) as youth,
            COALESCE(SUM(progress_attendances.community_other),0) as community_other,

            COALESCE(SUM(progress_attendances.organizations),0) as organizations,
            COALESCE(SUM(progress_attendances.ministries),0) as ministries,
            COALESCE(SUM(progress_attendances.communities),0) as communities,
            COALESCE(SUM(progress_attendances.governments),0) as governments,
            COALESCE(SUM(progress_attendances.institutional_other),0) as institutional_other
        ')
            ->first();

        $summaryTotal = (int)$summary->male + (int)$summary->female + (int)$summary->other;

        // =========================
        // 2) Table by activity
        // =========================
        $byActivity = DB::table('activities')
            ->join('progress_reports', 'progress_reports.activity_id', '=', 'activities.id')
            ->join('progress_attendances', 'progress_attendances.progress_report_id', '=', 'progress_reports.id')
            ->when($year, fn($q) => $q->whereYear('progress_reports.report_date', $year))
            ->when($programId, fn($q) => $q->where('activities.program_id', $programId))
            ->when($donorCode, function ($q) use ($donorCode) {
                $q->whereExists(function ($sub) use ($donorCode) {
                    $sub->select(DB::raw(1))
                        ->from('progress_donors')
                        ->whereColumn('progress_donors.progress_report_id', 'progress_reports.id')
                        ->where('progress_donors.donor_code', $donorCode);
                });
            })
            ->groupBy('activities.id', 'activities.activity_code')
            ->selectRaw('
            activities.id as activity_id,
            activities.activity_code as activity,

            COALESCE(SUM(progress_attendances.male),0) as male,
            COALESCE(SUM(progress_attendances.female),0) as female,
            COALESCE(SUM(progress_attendances.other),0) as other,
            COALESCE(SUM(progress_attendances.pwd),0) as pwd,
            COALESCE(SUM(progress_attendances.indigenous),0) as ip
        ')
            ->orderBy('activities.activity_code')
            ->get()
            ->map(function ($row) {
                $row->total = (int)$row->male + (int)$row->female + (int)$row->other;
                return $row;
            });

        return response()->json([
            'summary' => [
                'total' => $summaryTotal,

                'male' => (int)$summary->male,
                'female' => (int)$summary->female,
                'other' => (int)$summary->other,

                'lgbtqia' => (int)$summary->lgbtqia,
                'indigenous' => (int)$summary->indigenous,
                'pwd' => (int)$summary->pwd,
                'monks' => (int)$summary->monks,
                'youth' => (int)$summary->youth,
                'community_other' => (int)$summary->community_other,

                'organizations' => (int)$summary->organizations,
                'ministries' => (int)$summary->ministries,
                'communities' => (int)$summary->communities,
                'governments' => (int)$summary->governments,
                'institutional_other' => (int)$summary->institutional_other,
            ],
            'rows' => $byActivity,
        ]);
    }
}
