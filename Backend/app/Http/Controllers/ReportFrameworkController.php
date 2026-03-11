<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class ReportFrameworkController extends Controller
{
    /**
     * Generate the framework data for the React preview
     */
    public function generate(Request $request)
    {
        $data = $this->buildFrameworkData($request);
        return response()->json(['framework_data' => $data]);
    }

    /**
     * Export the data directly as a CSV file
     */
    public function exportExcel(Request $request)
    {
        $data = $this->buildFrameworkData($request);

        $filename = "NGOF_Result_Framework_Report.csv";

        // Output stream
        $headers = [
            "Content-type"        => "text/csv",
            "Content-Disposition" => "attachment; filename=$filename",
            "Pragma"              => "no-cache",
            "Cache-Control"       => "must-revalidate, post-check=0, pre-check=0",
            "Expires"             => "0"
        ];

        $callback = function () use ($data) {
            $file = fopen('php://output', 'w');

            // Add BOM to fix UTF-8 in Excel
            fputs($file, $bom = (chr(0xEF) . chr(0xBB) . chr(0xBF)));

            // Header row
            fputcsv($file, ['Indicator', 'Definition', 'Target', '2024', '2025', '2026', 'Means of Verification', 'Next Actions']);

            // Data rows
            foreach ($data as $row) {
                if ($row['type'] === 'section') {
                    fputcsv($file, [$row['title'], '', '', '', '', '', '', '']);
                } else {
                    fputcsv($file, [
                        $row['indicator'] ?? '',
                        $row['definition'] ?? '',
                        $row['target'] ?? '',
                        $row['y2024'] ?? '',
                        $row['y2025'] ?? '',
                        $row['y2026'] ?? '',
                        $row['verification'] ?? '',
                        $row['nextActions'] ?? ''
                    ]);
                }
            }
            fclose($file);
        };

        return response()->stream($callback, 200, $headers);
    }

    /**
     * Reusable method to query DB and build the array structure
     */
    private function buildFrameworkData(Request $request)
    {
        $coverage = $request->input('coverage', 'program');
        $programId = $request->input('program_id');
        $projectId = $request->input('project_id');

        // 1. Get relevant project IDs based on coverage
        $projectsQuery = DB::table('projects');

        if ($coverage === 'program' && $programId && $programId !== 'all') {
            $pIds = DB::table('project_program')->where('program_id', $programId)->pluck('project_id');
            $projectsQuery->whereIn('id', $pIds);
        } elseif ($coverage === 'project' && $projectId && $projectId !== 'all') {
            $projectsQuery->where('id', $projectId);
        }

        $projectIds = $projectsQuery->pluck('id')->toArray();
        if (empty($projectIds)) {
            return [];
        }

        $data = [];

        // =========================================================
        // SECTION 1: IMPACT INDICATORS
        // =========================================================
        $impacts = DB::table('impact_indicators')->whereIn('project_id', $projectIds)->get();
        if ($impacts->count() > 0) {
            $data[] = ['type' => 'section', 'title' => 'Project Impacts (Long-Term Goals)'];

            foreach ($impacts as $imp) {
                $reports = DB::table('impact_report_indicators')->where('impact_indicator_id', $imp->id)->get()->keyBy('year');

                $data[] = [
                    'type' => 'data',
                    'indicator' => 'Impact: ' . $imp->indicator,
                    'definition' => 'Baseline: ' . ($imp->baseline ?? 'N/A'),
                    'target' => $imp->target_value ?? 'N/A',
                    'y2024' => $reports->has('2024') ? $reports['2024']->reported_value : '-',
                    'y2025' => $reports->has('2025') ? $reports['2025']->reported_value : '-',
                    'y2026' => $reports->has('2026') ? $reports['2026']->reported_value : '-',
                    'verification' => 'Impact Report',
                    'nextActions' => 'Ongoing'
                ];
            }
        }

        // =========================================================
        // SECTION 2: OUTCOMES & OBJECTIVES
        // =========================================================
        $objectives = DB::table('objectives')->whereIn('project_id', $projectIds)->get();
        foreach ($objectives as $obj) {
            $data[] = ['type' => 'section', 'title' => 'Outcome: ' . $obj->outcome];

            $outcomes = DB::table('objective_indicators')->where('objective_id', $obj->id)->get();
            foreach ($outcomes as $out) {
                $reports = DB::table('outcome_report_indicators')->where('objective_indicator_id', $out->id)->get()->keyBy('year');

                $data[] = [
                    'type' => 'data',
                    'indicator' => 'Outcome Ind: ' . $out->indicator,
                    'definition' => 'Baseline: ' . ($out->baseline ?? 'N/A'),
                    'target' => $out->target_value ?? 'N/A',
                    'y2024' => $reports->has('2024') ? $reports['2024']->reported_value : '-',
                    'y2025' => $reports->has('2025') ? $reports['2025']->reported_value : '-',
                    'y2026' => $reports->has('2026') ? $reports['2026']->reported_value : '-',
                    'verification' => 'Outcome Report',
                    'nextActions' => '-'
                ];
            }
        }

        // =========================================================
        // SECTION 3: OUTPUTS & ACTIVITIES
        // =========================================================
        $activities = DB::table('activities')->whereIn('project_id', $projectIds)->get();
        if ($activities->count() > 0) {
            $data[] = ['type' => 'section', 'title' => 'Outputs / Activity Targets'];

            foreach ($activities as $act) {
                $targets = DB::table('activity_targets')->where('activity_id', $act->id)->get();
                $yearly = DB::table('activity_yearly_targets')->where('activity_id', $act->id)->get()->keyBy('year');

                foreach ($targets as $t) {
                    $data[] = [
                        'type' => 'data',
                        'indicator' => 'Activity Output: ' . $t->description,
                        'definition' => 'Component: ' . $act->component,
                        'target' => 'See yearly breakdown',
                        'y2024' => $yearly->has('2024') ? $yearly['2024']->target : '-',
                        'y2025' => $yearly->has('2025') ? $yearly['2025']->target : '-',
                        'y2026' => $yearly->has('2026') ? $yearly['2026']->target : '-',
                        'verification' => 'Progress Reports',
                        'nextActions' => 'Status: ' . $act->status
                    ];
                }
            }
        }

        return $data;
    }
}
