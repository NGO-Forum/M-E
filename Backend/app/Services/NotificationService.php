<?php

namespace App\Services;

use App\Models\SystemSetting;
use App\Models\User;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\Log;
use App\Mail\ReportSubmittedMail;

class NotificationService
{
    public static function sendIfEnabled($report)
    {
        $settings = SystemSetting::first();

        // Stop if email notifications disabled
        if (!$settings || !$settings->email_notifications) {
            return;
        }

        try {

            // Send only to Admin and Manager
            $recipients = User::whereIn('role', ['admin', 'manager'])
                ->whereNotNull('email')
                ->get();

            foreach ($recipients as $user) {

                Mail::to($user->email)
                    ->send(new ReportSubmittedMail($report, $user));
            }

        } catch (\Exception $e) {
            Log::error('NotificationService Error: ' . $e->getMessage());
        }
    }
}
