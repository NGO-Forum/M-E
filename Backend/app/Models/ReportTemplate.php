<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class ReportTemplate extends Model
{
    protected $fillable = [
        'code','name','schema','system_prompt','is_active'
    ];

    protected $casts = [
        'schema' => 'array',
        'is_active' => 'boolean',
    ];
}