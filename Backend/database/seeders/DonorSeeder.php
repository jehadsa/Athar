<?php

namespace Database\Seeders;

use App\Models\CaseCategory;
use App\Models\Donor;
use App\Models\Role;
use App\Models\User;
use Illuminate\Database\Seeder;

class DonorSeeder extends Seeder
{
    public function run(): void
    {
        $donorRole = Role::query()->where('name', 'donor')->first();

        if (! $donorRole) {
            return;
        }

        $donorUsers = User::query()
            ->where('role_id', $donorRole->id)
            ->orderBy('id')
            ->get();

        if ($donorUsers->isEmpty()) {
            return;
        }

        $categories = CaseCategory::query()->orderBy('id')->pluck('id')->all();

        $profiles = [
            [
                'default_budget' => '500.00',
                'is_anonymous_default' => false,
                'saved_cases' => null,
            ],
            [
                'default_budget' => '1500.00',
                'is_anonymous_default' => true,
                'saved_cases' => null,
            ],
        ];

        foreach ($donorUsers as $index => $user) {
            $profile = $profiles[$index % count($profiles)];
            $categoryId = $categories !== [] ? $categories[$index % count($categories)] : null;

            Donor::query()->firstOrCreate(
                ['user_id' => $user->id],
                [
                    'case_category_id' => $categoryId,
                    'default_budget' => $profile['default_budget'],
                    'is_anonymous_default' => (bool) $profile['is_anonymous_default'],
                    'saved_cases' => $profile['saved_cases'],
                ]
            );
        }
    }
}
