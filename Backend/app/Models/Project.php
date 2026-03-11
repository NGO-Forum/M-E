<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Project extends Model
{
    protected $fillable = [
        'project_code',
        'project_name',
        'project_goal',
        'project_start',
        'project_end',
        'has_extension',
        'extension_start',
        'extension_end'
    ];

    public function programs()
    {
        return $this->belongsToMany(
            Program::class,
            'project_program'
        );
    }


    public function impactIndicators()
    {
        return $this->hasMany(ImpactIndicator::class);
    }

    public function objectives()
    {
        return $this->hasMany(Objective::class);
    }

    public function files()
    {
        return $this->hasMany(ProjectFile::class);
    }

    public function impactReports()
    {
        return $this->hasMany(ImpactReport::class);
    }
}
