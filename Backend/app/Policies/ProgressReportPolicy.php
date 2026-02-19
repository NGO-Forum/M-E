<?php

namespace App\Policies;

use App\Models\ProgressReport;
use App\Models\User;
use Illuminate\Auth\Access\Response;

class ProgressReportPolicy
{
    public function update(User $user, ProgressReport $report)
    {
        return $user->role === 'admin' || $user->id === $report->user_id;
    }

    public function delete(User $user, ProgressReport $report)
    {
        return $user->role === 'admin' || $user->id === $report->user_id;
    }
}

