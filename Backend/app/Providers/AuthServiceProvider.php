<?php

namespace App\Providers;

use App\Models\Activity;
use App\Models\ProgressReport;
use App\Models\ImpactReport;
use App\Policies\ActivityPolicy;
use App\Policies\ProgressReportPolicy;
use App\Policies\ImpactReportPolicy;
use Illuminate\Foundation\Support\Providers\AuthServiceProvider as ServiceProvider;

class AuthServiceProvider extends ServiceProvider
{
    /**
     * The model to policy mappings for the application.
     *
     * @var array<class-string, class-string>
     */
    protected $policies = [
        Activity::class => ActivityPolicy::class,
        ProgressReport::class => ProgressReportPolicy::class,
        ImpactReport::class => ImpactReportPolicy::class,
    ];

    /**
     * Register any authentication / authorization services.
     */
    public function boot(): void
    {
        $this->registerPolicies();
    }
}
