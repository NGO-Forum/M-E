<?php

namespace App\Console;

use Illuminate\Console\Scheduling\Schedule;
use Illuminate\Foundation\Console\Kernel as ConsoleKernel;
use Illuminate\Support\Facades\Mail;
use App\Models\SystemSetting;
use App\Models\Activity;
use App\Mail\ReminderMail;
use Carbon\Carbon;

class Kernel extends ConsoleKernel
{
    /**
     * Define the application's command schedule.
     */
    protected function schedule(Schedule $schedule)
    {
        $schedule->call(function () {

            $settings = SystemSetting::first();

            // If reminder disabled → stop
            if (!$settings || !$settings->submission_reminders) {
                return;
            }

            $today = Carbon::today();

            // Find activities ending in 5 days
            $activities = Activity::whereDate(
                'end_date',
                $today->copy()->addDays(5)
            )->with(['user'])->get();

            foreach ($activities as $activity) {

                // Check if report exists
                $reportExists = $activity->progressReports()->exists();

                if (!$reportExists && $activity->user?->email) {

                    Mail::to($activity->user->email)
                        ->queue(new ReminderMail($activity));
                }
            }
        })->dailyAt('08:00');
    }


    /**
     * Register the commands for the application.
     */
    protected function commands(): void
    {
        $this->load(__DIR__ . '/Commands');

        require base_path('routes/console.php');
    }
}
