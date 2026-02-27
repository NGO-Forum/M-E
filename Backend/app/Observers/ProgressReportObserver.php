<?php

namespace App\Observers;

use App\Models\ProgressReport;
use Illuminate\Support\Facades\DB;

class ProgressReportObserver
{
    private function syncActivityStatus(?int $activityId, ?string $reportDate): void
    {
        if (!$activityId || !$reportDate) return;

        $year = (int) date('Y', strtotime($reportDate));

        // Target for this activity in this year (target is string in DB, cast to int)
        $target = (int) DB::table('activity_yearly_targets')
            ->where('activity_id', $activityId)
            ->where('year', $year)
            ->value('target');

        // Count progress reports in the same year
        $counts = DB::table('progress_reports')
            ->where('activity_id', $activityId)
            ->whereYear('report_date', $year)
            ->selectRaw('LOWER(status) as status, COUNT(*) as total')
            ->groupByRaw('LOWER(status)')
            ->pluck('total', 'status');

        $completedCount  = (int) ($counts['completed'] ?? 0);
        $inProgressCount = (int) (($counts['in progress'] ?? 0) + ($counts['in_progress'] ?? 0));

        // Decide status
        if ($target > 0 && $completedCount >= $target) {
            $status = 'Completed';
        } elseif ($completedCount > 0 || $inProgressCount > 0) {
            $status = 'In Progress';
        } else {
            $status = 'Planned';
        }

        DB::table('activities')
            ->where('id', $activityId)
            ->update([
                'status' => $status,
                'updated_at' => now(),
            ]);
    }

    public function created(ProgressReport $report): void
    {
        $this->syncActivityStatus($report->activity_id, $report->report_date);
    }

    public function updated(ProgressReport $report): void
    {
        // Sync current
        $this->syncActivityStatus($report->activity_id, $report->report_date);

        // If activity_id or report_date changed, also sync the old one
        $oldActivityId = $report->getOriginal('activity_id');
        $oldReportDate = $report->getOriginal('report_date');

        if (
            $oldActivityId && $oldReportDate &&
            ($oldActivityId != $report->activity_id || $oldReportDate != $report->report_date)
        ) {
            $this->syncActivityStatus($oldActivityId, $oldReportDate);
        }
    }

    public function deleted(ProgressReport $report): void
    {
        $this->syncActivityStatus($report->activity_id, $report->report_date);
    }
}
