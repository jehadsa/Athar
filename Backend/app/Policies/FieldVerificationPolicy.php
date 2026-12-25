<?php

namespace App\Policies;

use App\Models\FieldVerification;
use App\Models\MedicalCase;
use App\Models\User;

class FieldVerificationPolicy
{
    public function viewAny(User $user): bool
    {
        return true;
    }

    public function view(User $user, FieldVerification $fieldVerification): bool
    {
        return (bool) $fieldVerification->medicalCase?->isRelatedTo($user);
    }

    public function create(User $user, ?MedicalCase $case = null): bool
    {
        return $this->canApproveMedical($user, $case) || $this->canApproveFinancial($user, $case);
    }

    public function update(User $user, FieldVerification $fieldVerification): bool
    {
        $case = $fieldVerification->medicalCase;

        return $this->canApproveMedical($user, $case) || $this->canApproveFinancial($user, $case);
    }

    public function delete(User $user, FieldVerification $fieldVerification): bool
    {
        return $user->hasRole('admin');
    }

    public function approveMedical(User $user, ?MedicalCase $case): bool
    {
        return $this->canApproveMedical($user, $case);
    }

    public function approveFinancial(User $user, ?MedicalCase $case): bool
    {
        return $this->canApproveFinancial($user, $case);
    }

    private function isVerifiedExpert(User $user): bool
    {
        $expert = $user->relationLoaded('expert') ? $user->expert : $user->expert()->first();

        return $expert !== null && $expert->verification_status === 'verified';
    }

    private function canApproveMedical(User $user, ?MedicalCase $case): bool
    {
        if ($user->hasRole('admin') || $this->isVerifiedExpert($user)) {
            return true;
        }

        if ($case && $case->medical_facility_id) {
            return $user->medicalFacilities()
                ->where('medical_facilities.id', $case->medical_facility_id)
                ->exists();
        }

        return false;
    }

    private function canApproveFinancial(User $user, ?MedicalCase $case): bool
    {
        if ($user->hasRole('admin')) {
            return true;
        }

        if ($case && $case->charity_id) {
            return $user->charities()
                ->where('charities.id', $case->charity_id)
                ->exists();
        }

        return false;
    }
}
