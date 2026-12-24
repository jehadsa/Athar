<?php

namespace App\Policies;

use App\Models\MedicalCase;
use App\Models\User;

class MedicalCasePolicy
{
    public function viewAny(User $user): bool
    {
        return true;
    }

    public function view(User $user, MedicalCase $medicalCase): bool
    {
        return $medicalCase->published_at !== null || $medicalCase->isRelatedTo($user);
    }

    public function create(User $user): bool
    {
        if ($user->hasRole('admin')) {
            return true;
        }

        return $user->patient()->exists()
            || $user->medicalFacilities()->exists()
            || $user->charities()->exists();
    }

    public function update(User $user, MedicalCase $medicalCase): bool
    {
        if ($user->hasRole('admin')) {
            return true;
        }

        if (! in_array($medicalCase->verification_status, ['pending', 'needs_revision'], true)) {
            return false;
        }

        if ($medicalCase->patient_id && $user->patient?->id === $medicalCase->patient_id) {
            return true;
        }

        if ($medicalCase->medical_facility_id && $this->belongsToFacility($user, $medicalCase->medical_facility_id)) {
            return true;
        }

        if ($medicalCase->charity_id && $this->belongsToCharity($user, $medicalCase->charity_id)) {
            return true;
        }

        return false;
    }

    public function changeVerificationStatus(User $user, MedicalCase $medicalCase): bool
    {
        if ($user->hasRole('admin') || $this->isVerifiedExpert($user)) {
            return true;
        }

        if ($medicalCase->medical_facility_id && $this->belongsToFacility($user, $medicalCase->medical_facility_id)) {
            return true;
        }

        if ($medicalCase->charity_id && $this->belongsToCharity($user, $medicalCase->charity_id)) {
            return true;
        }

        return false;
    }

    public function changeFundingStatus(User $user, MedicalCase $medicalCase): bool
    {
        return $user->hasRole('admin')
            || ($medicalCase->charity_id && $this->belongsToCharity($user, $medicalCase->charity_id));
    }

    public function delete(User $user, MedicalCase $medicalCase): bool
    {
        return $user->hasRole('admin');
    }

    private function isVerifiedExpert(User $user): bool
    {
        $expert = $user->relationLoaded('expert') ? $user->expert : $user->expert()->first();

        return $expert !== null && $expert->verification_status === 'verified';
    }

    private function belongsToFacility(User $user, int $facilityId): bool
    {
        return $user->medicalFacilities()
            ->where('medical_facilities.id', $facilityId)
            ->exists();
    }

    private function belongsToCharity(User $user, int $charityId): bool
    {
        return $user->charities()
            ->where('charities.id', $charityId)
            ->exists();
    }
}
