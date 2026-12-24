<?php

namespace App\Policies;

use App\Models\CasePriorityScore;
use App\Models\MedicalCase;
use App\Models\User;

class CasePriorityScorePolicy
{
    public function viewAny(User $user): bool
    {
        return $user->hasRole('admin')
            || $user->hasRole('charity')
            || $user->hasRole('medical_facility');
    }

    public function view(User $user, CasePriorityScore $casePriorityScore): bool
    {
        if ($user->hasRole('admin')) {
            return true;
        }

        $case = $casePriorityScore->medicalCase;
        if (! $case) {
            return false;
        }

        if ($user->hasRole('charity') && isset($case->charity_id)) {
            return $user->charities()->where('charities.id', $case->charity_id)->exists();
        }

        if ($user->hasRole('medical_facility') && isset($case->medical_facility_id)) {
            return $user->medicalFacilities()
                ->where('medical_facilities.id', $case->medical_facility_id)
                ->exists();
        }

        return false;
    }

    public function calculate(User $user, MedicalCase $medicalCase): bool
    {
        if ($user->hasRole('admin')) {
            return true;
        }

        if ($user->hasRole('charity') && isset($medicalCase->charity_id)) {
            return $user->charities()->where('charities.id', $medicalCase->charity_id)->exists();
        }

        return false;
    }
}
