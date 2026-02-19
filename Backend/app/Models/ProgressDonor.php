<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class ProgressDonor extends Model
{
    protected $fillable = [
        'progress_report_id',
        'donor_code',
        'remarks',
    ];
}
