<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class ActivityDonor extends Model
{
    use HasFactory;

    protected $fillable = ['activity_id', 'donor_code', 'amount'];

    public function activity()
    {
        return $this->belongsTo(Activity::class);
    }
}
