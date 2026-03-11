<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class ProgressReport extends Model
{
    protected $fillable = [
        'activity_id',
        'user_id',
        'report_type',
        'report_date',
        'status',
        'event_name',
        'program',
        'organizer',
        'notes',
        'when',
        'where',
        'challenges',
        'lessons',
        'solution',
        'media_url',
    ];

    protected $casts = [
        'report_date' => 'date',
    ];

    /* ================= RELATIONSHIPS ================= */

    public function activity()
    {
        return $this->belongsTo(Activity::class);
    }

    public function user()
    {
        return $this->belongsTo(User::class);
    }

    public function donors()
    {
        return $this->hasMany(ProgressDonor::class);
    }

    public function achievements()
    {
        return $this->hasMany(ProgressAchievement::class);
    }

    public function attendance()
    {
        return $this->hasOne(ProgressAttendance::class);
    }

    public function files()
    {
        return $this->hasMany(ProgressFile::class);
    }
}
