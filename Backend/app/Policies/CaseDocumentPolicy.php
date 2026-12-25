<?php

namespace App\Policies;

use App\Models\CaseDocument;
use App\Models\MedicalCase;
use App\Models\User;

class CaseDocumentPolicy
{
    private function isPrivileged(User $user): bool
    {
        return $user->hasRole('admin')
            || $user->charities()->exists()
            || $user->medicalFacilities()->exists();
    }

    private function canAccessCase(User $user, ?MedicalCase $case): bool
    {
        if (! $case) {
            return false;
        }

        return $case->isRelatedTo($user);
    }

    public function viewAny(User $user): bool
    {
        return $this->isPrivileged($user)
            || $user->expert()->exists()
            || $user->patient()->exists();
    }

    public function view(User $user, CaseDocument $caseDocument): bool
    {
        return $this->canAccessCase($user, $caseDocument->medicalCase);
    }

    public function create(User $user): bool
    {
        return $this->isPrivileged($user)
            || $user->expert()->exists()
            || $user->patient()->exists();
    }

    public function update(User $user, CaseDocument $caseDocument): bool
    {
        if ($user->hasRole('admin')) {
            return true;
        }

        return $this->canAccessCase($user, $caseDocument->medicalCase)
            && ($this->isPrivileged($user) || $user->expert()->exists());
    }

    public function delete(User $user, CaseDocument $caseDocument): bool
    {
        return $this->canAccessCase($user, $caseDocument->medicalCase) && $this->isPrivileged($user);
    }

    public function download(User $user, CaseDocument $caseDocument): bool
    {
        return $this->view($user, $caseDocument);
    }
}
