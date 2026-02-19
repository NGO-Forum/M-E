<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class ProgressAttendance extends Model
{
    protected $fillable = [
        'progress_report_id',
        'male',
        'female',
        'other',
        'lgbtqia',
        'indigenous',
        'pwd',
        'monks',
        'youth',
        'community_other',
        'organizations',
        'ministries',
        'communities',
        'governments',
        'institutional_other',
    ];
}
