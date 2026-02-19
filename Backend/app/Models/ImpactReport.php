<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class ImpactReport extends Model
{
    use HasFactory;
    protected $fillable = [
        'user_id',
        'project_id',
        'program_id',
        'report_date'
    ];

    /* ================= Relationships ================= */

    public function impactIndicators()
    {
        return $this->hasMany(ImpactReportIndicator::class);
    }

    public function outcomeIndicators()
    {
        return $this->hasMany(OutcomeReportIndicator::class);
    }

    public function outcomeTargets()
    {
        return $this->hasMany(OutcomeTargetReport::class);
    }

    public function project()
    {
        return $this->belongsTo(Project::class);
    }

    public function program()
    {
        return $this->belongsTo(Program::class);
    }

    public function user()
    {
        return $this->belongsTo(User::class);
    }
}
