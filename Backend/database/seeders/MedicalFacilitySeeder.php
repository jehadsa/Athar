<?php

namespace Database\Seeders;

use App\Models\MedicalFacility;
use App\Models\Role;
use App\Models\User;
use Illuminate\Database\Seeder;

class MedicalFacilitySeeder extends Seeder
{
    public function run(): void
    {
        $facility = MedicalFacility::query()->firstOrCreate(
            ['license_number' => 'MED-2026-001'],
            [
                'name' => 'مركز أثر الطبي التخصصي',
                'type' => 'clinic',
                'specialty' => 'الطب العام والإسعاف',
                'city' => 'دمشق',
                'address' => 'دمشق - سوريا',
                'phone' => '0922222222',
                'is_trusted' => true,
                'verification_status' => 'verified',
            ]
        );

        $roleId = Role::query()->where('name', 'medical_facility')->value('id');

        if (! $roleId) {
            return;
        }

        $users = User::query()->where('role_id', $roleId)->get();

        foreach ($users as $user) {
            $facility->users()->syncWithoutDetaching([
                $user->id => ['position' => 'مدير المنشأة'],
            ]);
        }
    }
}
