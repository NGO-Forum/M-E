<?php

namespace App\Policies;

use App\Models\ImpactReport;
use App\Models\User;
use Illuminate\Auth\Access\Response;

class ImpactReportPolicy
{
    /* =====================
       CREATE
    ====================== */
    public function create(User $user)
    {
        return true; // any authenticated user
    }

    /* =====================
       UPDATE
    ====================== */
    public function update(User $user, ImpactReport $report)
    {
        return $user->role === 'admin'
            || $user->id === $report->user_id;
    }

    /* =====================
       DELETE
    ====================== */
    public function delete(User $user, ImpactReport $report)
    {
        return $user->role === 'admin'
            || $user->id === $report->user_id;
    }
}

