<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class ProgressAchievement extends Model
{
    protected $fillable = [
        'progress_report_id',
        'year',
        'description',
    ];
}
