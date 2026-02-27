<?php

namespace App\Providers;

use Illuminate\Support\ServiceProvider;
use App\Models\ProgressReport;
use App\Observers\ProgressReportObserver;

class AppServiceProvider extends ServiceProvider
{
    public function register(): void {}

    public function boot(): void
    {
        ProgressReport::observe(ProgressReportObserver::class);
    }
}
