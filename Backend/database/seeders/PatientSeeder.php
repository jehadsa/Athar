<?php

namespace Database\Seeders;

use App\Models\Patient;
use App\Models\Role;
use App\Models\User;
use Illuminate\Database\Seeder;

class PatientSeeder extends Seeder
{
    public function run(): void
    {
        $patientRole = Role::query()->where('name', 'patient')->first();

        if (! $patientRole) {
            return;
        }

        $patientUsers = User::query()
            ->where('role_id', $patientRole->id)
            ->orderBy('id')
            ->get();

        if ($patientUsers->isEmpty()) {
            return;
        }

        $profiles = [
            [
                'date_of_birth' => '1991-04-12',
                'gender' => 'female',
                'city' => 'Damascus',
                'address' => 'Al-Midan, Main Street',
                'guardian_relation' => 'husband',
                'family_members_count' => 4,
                'monthly_income_range' => 'low',
                'social_status' => 'married',
                'is_anonymized' => true,
            ],
            [
                'date_of_birth' => '1984-09-23',
                'gender' => 'male',
                'city' => 'Homs',
                'address' => 'Al-Waer, Block 7',
                'guardian_relation' => 'self',
                'family_members_count' => 5,
                'monthly_income_range' => 'very_low',
                'social_status' => 'married',
                'is_anonymized' => true,
            ],
            [
                'date_of_birth' => '2001-01-17',
                'gender' => 'female',
                'city' => 'Aleppo',
                'address' => 'Al-Furqan, Sector 3',
                'guardian_relation' => 'father',
                'family_members_count' => 3,
                'monthly_income_range' => 'low',
                'social_status' => 'single',
                'is_anonymized' => false,
            ],
        ];

        foreach ($patientUsers as $index => $user) {
            $profile = $profiles[$index % count($profiles)];

            Patient::query()->firstOrCreate(
                ['user_id' => $user->id],
                [
                    'date_of_birth' => $profile['date_of_birth'],
                    'gender' => $profile['gender'],
                    'city' => $profile['city'],
                    'address' => $profile['address'],
                    'guardian_relation' => $profile['guardian_relation'],
                    'family_members_count' => (int) $profile['family_members_count'],
                    'monthly_income_range' => $profile['monthly_income_range'],
                    'social_status' => $profile['social_status'],
                    'is_anonymized' => (bool) $profile['is_anonymized'],
                ]
            );
        }
    }
}
