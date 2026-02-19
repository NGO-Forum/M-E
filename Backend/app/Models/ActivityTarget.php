<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class ActivityTarget extends Model
{
    use HasFactory;

    protected $fillable = ['description'];

    public function activity()
    {
        return $this->belongsTo(Activity::class);
    }
}
