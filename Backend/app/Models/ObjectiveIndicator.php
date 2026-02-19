<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class ObjectiveIndicator extends Model
{
    protected $fillable = [
        'objective_id',
        'indicator',
        'baseline',
        'target_year',
        'target_value'
    ];

    public function objective()
    {
        return $this->belongsTo(Objective::class);
    }
}
