<?php

namespace Database\Seeders;

use App\Models\Role;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class UserSeeder extends Seeder
{
    public function run(): void
    {
        $users = [
            [
                'role' => 'charity',
                'name' => 'Athar Charity',
                'email' => 'charity@athar.com',
                'phone' => '0911111111',
            ],
            [
                'role' => 'medical_facility',
                'name' => 'Al-Amal Medical Facility',
                'email' => 'facility@athar.com',
                'phone' => '0922222222',
            ],
            [
                'role' => 'expert',
                'name' => 'Dr. Ahmad Expert',
                'email' => 'expert@athar.com',
                'phone' => '0933333333',
            ],
            [
                'role' => 'patient',
                'name' => 'Test Patient',
                'email' => 'patient@athar.com',
                'phone' => '0944444444',
            ],
            [
                'role' => 'donor',
                'name' => 'Test Donor',
                'email' => 'donor@athar.com',
                'phone' => '0955555555',
            ],
        ];

        foreach ($users as $data) {
            $role = Role::query()->where('name', $data['role'])->first();

            if (! $role) {
                continue;
            }

            User::query()->firstOrCreate(
                ['email' => $data['email']],
                [
                    'role_id' => $role->id,
                    'name' => $data['name'],
                    'phone' => $data['phone'],
                    'password' => Hash::make('password123'),
                    'status' => 'active',
                    'email_verified_at' => now(),
                ]
            );
        }
    }
}
