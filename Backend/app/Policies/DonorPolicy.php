<?php

namespace App\Policies;

use App\Models\Donor;
use App\Models\User;

class DonorPolicy
{
    private function isPrivileged(User $user): bool
    {
        return $user->hasRole('admin') || $user->charities()->exists();
    }

    public function viewAny(User $user): bool
    {
        return $this->isPrivileged($user) || $user->donor()->exists();
    }

    public function view(User $user, Donor $donor): bool
    {
        if ($this->isPrivileged($user)) {
            return true;
        }

        return (int) $donor->user_id === (int) $user->id;
    }

    public function create(User $user): bool
    {
        return $this->isPrivileged($user) || $user->hasRole('donor');
    }

    public function update(User $user, Donor $donor): bool
    {
        if ($this->isPrivileged($user)) {
            return true;
        }

        return (int) $donor->user_id === (int) $user->id;
    }

    public function delete(User $user, Donor $donor): bool
    {
        return $user->hasRole('admin');
    }
}
