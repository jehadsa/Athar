<?php

namespace App\Policies;

use App\Models\Patient;
use App\Models\User;

class PatientPolicy
{
    private function isPrivileged(User $user): bool
    {
        return $user->hasRole('admin')
            || $user->charities()->exists()
            || $user->medicalFacilities()->exists()
            || $user->expert()->exists();
    }

    public function viewAny(User $user): bool
    {
        return $this->isPrivileged($user) || $user->patient()->exists();
    }

    public function view(User $user, Patient $patient): bool
    {
        if ($this->isPrivileged($user)) {
            return true;
        }

        return (int) $patient->user_id === (int) $user->id;
    }

    public function create(User $user): bool
    {
        return $this->isPrivileged($user) || $user->hasRole('patient');
    }

    public function update(User $user, Patient $patient): bool
    {
        if ($this->isPrivileged($user)) {
            return true;
        }

        return (int) $patient->user_id === (int) $user->id;
    }

    public function delete(User $user, Patient $patient): bool
    {
        return $user->hasRole('admin') || $user->charities()->exists();
    }
}
