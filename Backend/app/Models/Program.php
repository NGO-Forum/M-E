<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Program extends Model
{
    protected $fillable = ['name'];

    public function projects()
    {
        return $this->belongsToMany(
            Project::class,
            'project_program'
        );
    }

    public function activities()
    {
        return $this->hasMany(Activity::class);
    }

    public function impactReports()
    {
        return $this->hasMany(ImpactReport::class);
    }
}
