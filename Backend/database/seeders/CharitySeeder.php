<?php

namespace Database\Seeders;

use App\Models\Charity;
use App\Models\Role;
use App\Models\User;
use Illuminate\Database\Seeder;

class CharitySeeder extends Seeder
{
    public function run(): void
    {
        $charity = Charity::query()->firstOrCreate(
            ['registration_number' => 'CHR-2026-001'],
            [
                'name' => 'جمعية أثر الخيرية',
                'phone' => '0911111111',
                'email' => 'info@athar-charity.com',
                'address' => 'دمشق - سوريا',
                'license_file' => 'licenses/athar-charity.pdf',
                'verification_status' => 'verified',
            ]
        );

        $roleId = Role::query()->where('name', 'charity')->value('id');

        if (! $roleId) {
            return;
        }

        $users = User::query()->where('role_id', $roleId)->get();

        foreach ($users as $user) {
            $charity->users()->syncWithoutDetaching([
                $user->id => ['position' => 'مدير الجمعية'],
            ]);
        }
    }
}
