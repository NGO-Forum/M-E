<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class ProgressFile extends Model
{
    protected $fillable = [
        'progress_report_id',
        'file_path',
        'type', // image | document
    ];
}
