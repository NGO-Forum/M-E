<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class ImpactIndicator extends Model
{
    protected $fillable = [
        'project_id',
        'indicator',
        'baseline',
        'target_year',
        'target_value'
    ];

    public function project()
    {
        return $this->belongsTo(Project::class);
    }
}
