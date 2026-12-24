<?php

namespace App\Policies;

use App\Models\MedicalFacility;
use App\Models\User;
use Illuminate\Support\Facades\DB;

class MedicalFacilityPolicy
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
    return DB::table('medical_facility_user')
        ->where('user_id', $user->id)
        ->exists();
}

    public function view(User $user, MedicalFacility $facility): bool
    {
        return $this->positionInFacility($user, $facility) !== null;
    }

    public function create(User $user): bool
    {
        return false; // إنشاء منشأة جديدة للأدمن فقط
    }

    public function update(User $user, MedicalFacility $facility): bool
    {
        return $this->positionInFacility($user, $facility) === 'manager';
    }

    public function delete(User $user, MedicalFacility $facility): bool
    {
        return $this->positionInFacility($user, $facility) === 'manager';
    }

    public function viewStaff(User $user, MedicalFacility $facility): bool
    {
        return in_array($this->positionInFacility($user, $facility), ['manager', 'accountant'], true);
    }

    public function addStaff(User $user, MedicalFacility $facility): bool
    {
        return $this->positionInFacility($user, $facility) === 'manager';
    }

    public function updateStaff(User $user, MedicalFacility $facility): bool
    {
        return $this->positionInFacility($user, $facility) === 'manager';
    }

    public function removeStaff(User $user, MedicalFacility $facility): bool
    {
        return $this->positionInFacility($user, $facility) === 'manager';
    }

    private function positionInFacility(User $user, MedicalFacility $facility): ?string
    {
        $position = DB::table('medical_facility_user')
            ->where('medical_facility_id', $facility->id)
            ->where('user_id', $user->id)
            ->value('position');

        return is_string($position) ? $position : null;
    }

    private function userPositions(User $user)
    {
        return DB::table('medical_facility_user')
            ->where('user_id', $user->id)
            ->pluck('position');
    }
}
