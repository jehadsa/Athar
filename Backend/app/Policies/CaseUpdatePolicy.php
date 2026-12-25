<?php

namespace App\Policies;

use App\Models\CaseUpdate;
use App\Models\MedicalCase;
use App\Models\User;

class CaseUpdatePolicy
{
    public function viewAny(User $user): bool
    {
        return $user->hasRole('admin')
            || $user->hasRole('charity')
            || $user->hasRole('medical_facility')
            || $user->hasRole('patient');
    }

    public function view(User $user, CaseUpdate $caseUpdate): bool
    {
        if ($user->hasRole('admin')) {
            return true;
        }

        $case = $caseUpdate->medicalCase;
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

        if ($user->hasRole('patient')) {
            return (int) ($case->patient?->user_id) === (int) $user->id;
        }

        return false;
    }

    public function create(User $user, ?MedicalCase $medicalCase = null): bool
    {
        if ($user->hasRole('admin')) {
            return true;
        }

        if ($medicalCase === null) {
            return $user->hasRole('charity') || $user->hasRole('medical_facility');
        }

        if ($user->hasRole('charity') && isset($medicalCase->charity_id)) {
            return $user->charities()->where('charities.id', $medicalCase->charity_id)->exists();
        }

        if ($user->hasRole('medical_facility') && isset($medicalCase->medical_facility_id)) {
            return $user->medicalFacilities()
                ->where('medical_facilities.id', $medicalCase->medical_facility_id)
                ->exists();
        }

        return false;
    }

    public function update(User $user, CaseUpdate $caseUpdate): bool
    {
        if ($user->hasRole('admin')) {
            return true;
        }

        if ((int) $caseUpdate->user_id === (int) $user->id) {
            return true;
        }

        $case = $caseUpdate->medicalCase;
        if ($case && $user->hasRole('charity') && isset($case->charity_id)) {
            return $user->charities()->where('charities.id', $case->charity_id)->exists();
        }

        return false;
    }

    public function delete(User $user, CaseUpdate $caseUpdate): bool
    {
        if ($user->hasRole('admin')) {
            return true;
        }

        return (int) $caseUpdate->user_id === (int) $user->id;
    }
}
