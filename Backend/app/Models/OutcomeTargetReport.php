<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class OutcomeTargetReport extends Model
{
    protected $fillable = [
        'impact_report_id',
        'description',
    ];

    public function report()
    {
        return $this->belongsTo(ImpactReport::class);
    }
}
