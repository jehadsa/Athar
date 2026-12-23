<?php

namespace App\Providers;

use App\Models\Charity;
use App\Models\Expert;
use App\Models\FieldVerification;
use App\Models\MedicalFacility;
use App\Policies\CharityPolicy;
use App\Policies\ExpertPolicy;
use App\Policies\FieldVerificationPolicy;
use App\Policies\MedicalFacilityPolicy;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    public function register(): void
    {
        //
    }

    public function boot(): void
    {
        Gate::policy(Charity::class, CharityPolicy::class);
        Gate::policy(MedicalFacility::class, MedicalFacilityPolicy::class);
        Gate::policy(Expert::class, ExpertPolicy::class);
        Gate::policy(FieldVerification::class, FieldVerificationPolicy::class);
    }
}
