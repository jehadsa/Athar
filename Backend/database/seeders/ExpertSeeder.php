<?php

namespace Database\Seeders;

use App\Models\Expert;
use App\Models\Role;
use App\Models\User;
use Illuminate\Database\Seeder;

class ExpertSeeder extends Seeder
{
    public function run(): void
    {
        $roleId = Role::query()->where('name', 'expert')->value('id');

        if (! $roleId) {
            return;
        }

        $users = User::query()->where('role_id', $roleId)->get();

        foreach ($users as $index => $user) {
            Expert::query()->firstOrCreate(
                ['user_id' => $user->id],
                [
                    'expert_type' => 'doctor',
                    'specialty' => 'الطب الباطني والطوارئ',
                    'license_number' => 'EXP-2026-' . str_pad((string) ($index + 1), 3, '0', STR_PAD_LEFT),
                    'years_of_experience' => 8,
                    'verification_status' => 'verified',
                    'can_publish_directly' => false,
                ]
            );
        }
    }
}
