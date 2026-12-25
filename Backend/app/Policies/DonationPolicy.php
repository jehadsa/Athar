<?php

namespace App\Policies;

use App\Models\Donation;
use App\Models\User;

class DonationPolicy
{
    public function viewAny(User $user): bool
    {
        return $user->hasRole('admin')
            || $user->charities()->exists()
            || $user->donor()->exists();
    }

    public function view(User $user, Donation $donation): bool
    {
        if ($user->hasRole('admin') || $this->ownsCaseCharity($user, $donation)) {
            return true;
        }

        $donorId = $user->donor?->id;

        return $donorId !== null && (int) $donation->donor_id === (int) $donorId;
    }

    public function create(User $user): bool
    {
        return $user->hasRole('admin')
            || $user->charities()->exists()
            || $user->donor()->exists();
    }

    public function complete(User $user, Donation $donation): bool
    {
        if ($user->hasRole('admin') || $this->ownsCaseCharity($user, $donation)) {
            return true;
        }

        // للتطوير فقط: المتبرع يؤكد تبرعه عبر بوابة الدفع التجريبية
        return config('services.payments.allow_simulated')
            && $user->donor?->id === (int) $donation->donor_id;
    }

    private function ownsCaseCharity(User $user, Donation $donation): bool
    {
        $charityId = $donation->medicalCase?->charity_id;

        return $charityId && $user->charities()->where('charities.id', $charityId)->exists();
    }
}
