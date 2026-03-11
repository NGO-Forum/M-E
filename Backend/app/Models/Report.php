<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Report extends Model
{
    protected $fillable = [
        'template_id','user_id','filters','report_json','title','status'
    ];

    protected $casts = [
        'filters' => 'array',
        'report_json' => 'array',
    ];

    public function template()
    {
        return $this->belongsTo(ReportTemplate::class, 'template_id');
    }
}