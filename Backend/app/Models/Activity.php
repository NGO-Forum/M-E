<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Activity extends Model
{
    use HasFactory;
    protected $fillable = [
        'user_id',
        'program_id',
        'project_id',
        'activity_code',
        'budget_code',
        'project_goal',
        'start_date',
        'end_date',
        'planned_budget',
        'annual_budget',
        'component',
        'status'
    ];

    public function program()
    {
        return $this->belongsTo(Program::class);
    }
    public function project()
    {
        return $this->belongsTo(Project::class);
    }
    public function donors()
    {
        return $this->hasMany(ActivityDonor::class);
    }
    public function targets()
    {
        return $this->hasMany(ActivityTarget::class);
    }
    public function yearlyTargets()
    {
        return $this->hasMany(ActivityYearlyTarget::class);
    }

    public function progressReports()
    {
        return $this->hasMany(ProgressReport::class);
    }
}
