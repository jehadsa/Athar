<?php

namespace App\Providers;

use App\Models\AuditLog;
use App\Models\CaseDocument;
use App\Models\CasePriorityScore;
use App\Models\CaseUpdate;
use App\Models\Charity;
use App\Models\Donation;
use App\Models\Donor;
use App\Models\Expert;
use App\Models\FieldVerification;
use App\Models\FinancialLedger;
use App\Models\MedicalCase;
use App\Models\MedicalFacility;
use App\Models\Notification;
use App\Models\Patient;
use App\Policies\CaseDocumentPolicy;
use App\Policies\CasePriorityScorePolicy;
use App\Policies\CaseUpdatePolicy;
use App\Policies\CharityPolicy;
use App\Policies\DonationPolicy;
use App\Policies\DonorPolicy;
use App\Policies\ExpertPolicy;
use App\Policies\FieldVerificationPolicy;
use App\Policies\FinancialLedgerPolicy;
use App\Policies\MedicalCasePolicy;
use App\Policies\MedicalFacilityPolicy;
use App\Policies\NotificationPolicy;
use App\Policies\PatientPolicy;
use App\Models\CaseCategory;
use App\Models\User;
use App\Policies\AuditLogPolicy;
use App\Policies\CaseCategoryPolicy;
use App\Policies\UserPolicy;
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
        Gate::policy(Patient::class, PatientPolicy::class);
        Gate::policy(Donor::class, DonorPolicy::class);
        Gate::policy(Donation::class, DonationPolicy::class);
        Gate::policy(CaseDocument::class, CaseDocumentPolicy::class);
        Gate::policy(MedicalCase::class, MedicalCasePolicy::class);
        Gate::policy(Notification::class, NotificationPolicy::class);
        Gate::policy(FinancialLedger::class, FinancialLedgerPolicy::class);
        Gate::policy(CaseUpdate::class, CaseUpdatePolicy::class);
        Gate::policy(CasePriorityScore::class, CasePriorityScorePolicy::class);
        Gate::policy(CaseCategory::class, CaseCategoryPolicy::class);
        Gate::policy(AuditLog::class, AuditLogPolicy::class);
        Gate::policy(User::class, UserPolicy::class);

    }
}
