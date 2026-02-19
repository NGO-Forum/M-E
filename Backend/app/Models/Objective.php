<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Objective extends Model
{
    protected $fillable = ['project_id', 'outcome'];

    public function project()
    {
        return $this->belongsTo(Project::class);
    }

    public function indicators()
    {
        return $this->hasMany(ObjectiveIndicator::class);
    }
}
