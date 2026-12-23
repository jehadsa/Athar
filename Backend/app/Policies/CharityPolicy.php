<?php

namespace App\Policies;

use App\Models\Charity;
use App\Models\User;
use Illuminate\Support\Facades\DB;

class CharityPolicy
{
    public function before(User $user, string $ability): ?bool
    {
        if (($user->role ?? null) === 'admin') {
            return true;
        }

        return null;
    }

    public function viewAny(User $user): bool
    {
        return DB::table('charity_user')
            ->where('user_id', $user->id)
            ->exists();
    }

    public function view(User $user, Charity $charity): bool
    {
        return $this->hasPosition($user, $charity, ['manager', 'accountant', 'member']);
    }

    public function create(User $user): bool
    {
        return false;
    }

    public function update(User $user, Charity $charity): bool
    {
        return $this->hasPosition($user, $charity, ['manager']);
    }

    public function delete(User $user, Charity $charity): bool
    {
        return $this->hasPosition($user, $charity, ['manager']);
    }

    public function viewStaff(User $user, Charity $charity): bool
    {
        return $this->hasPosition($user, $charity, ['manager', 'accountant']);
    }

    public function addStaff(User $user, Charity $charity): bool
    {
        return $this->hasPosition($user, $charity, ['manager']);
    }

    public function updateStaff(User $user, Charity $charity): bool
    {
        return $this->hasPosition($user, $charity, ['manager']);
    }

    public function removeStaff(User $user, Charity $charity): bool
    {
        return $this->hasPosition($user, $charity, ['manager']);
    }

    private function hasPosition(User $user, Charity $charity, array $positions): bool
    {
        return DB::table('charity_user')
            ->where('charity_id', $charity->id)
            ->where('user_id', $user->id)
            ->whereIn('position', $positions)
            ->exists();
    }
}
