<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class ImpactReportIndicator extends Model
{
    protected $fillable = [
        'impact_report_id',
        'impact_indicator_id',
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
        return $this->belongsTo(ImpactIndicator::class, 'impact_indicator_id');
    }
}
