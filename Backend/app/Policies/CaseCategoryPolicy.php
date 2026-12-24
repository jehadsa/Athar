<?php

namespace App\Policies;

use App\Models\CaseCategory;
use App\Models\User;

class CaseCategoryPolicy
{
    public function viewAny(User $user): bool
    {
        return true;
    }

    public function view(User $user, CaseCategory $caseCategory): bool
    {
        return true;
    }

    public function create(User $user): bool
    {
        return $user->hasRole('admin');
    }

    public function update(User $user, CaseCategory $caseCategory): bool
    {
        return $user->hasRole('admin');
    }

    public function delete(User $user, CaseCategory $caseCategory): bool
    {
        return $user->hasRole('admin');
    }
}
