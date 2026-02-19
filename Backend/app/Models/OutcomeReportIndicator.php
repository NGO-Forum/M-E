<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class OutcomeReportIndicator extends Model
{
    protected $fillable = [
        'impact_report_id',
        'objective_indicator_id',
        'name',
        'reported_value',
        'progress',
        'year'
    ];

    public function report()
    {
        return $this->belongsTo(ImpactReport::class, 'impact_report_id');
    }

    public function indicator()
    {
        return $this->belongsTo(ObjectiveIndicator::class, 'objective_indicator_id');
    }
}
