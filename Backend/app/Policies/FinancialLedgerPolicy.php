<?php

namespace App\Policies;

use App\Models\FinancialLedger;
use App\Models\User;

class FinancialLedgerPolicy
{
    public function viewAny(User $user): bool
    {
        return $user->hasRole('admin')
            || $user->hasRole('charity');
    }

    public function view(User $user, FinancialLedger $financialLedger): bool
    {
        if ($user->hasRole('admin')) {
            return true;
        }

        $case = $financialLedger->medicalCase;
        if (! $case) {
            return false;
        }

        if ($user->hasRole('patient')) {
            return (int) ($case->patient?->user_id) === (int) $user->id;
        }

        if ($user->hasRole('charity') && isset($case->charity_id)) {
            return $user->charities()->where('charities.id', $case->charity_id)->exists();
        }

        return false;
    }
}
