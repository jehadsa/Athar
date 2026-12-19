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
        $roles = Role::all()->keyBy('name');

        $users = [
            [
                'name' => 'مدير النظام',
                'email' => 'admin@athar.test',
                'password' => Hash::make('Password123!'),
                'phone' => '0990000001',
                'status' => 'active',
                'role' => 'admin',
            ],
            [
                'name' => 'د. مراجع طبي',
                'email' => 'reviewer@athar.test',
                'password' => Hash::make('Password123!'),
                'phone' => '0990000002',
                'status' => 'active',
                'role' => 'reviewer',
            ],
            [
                'name' => 'حساب جمعية طبية',
                'email' => 'charity@athar.test',
                'password' => Hash::make('Password123!'),
                'phone' => '0990000003',
                'status' => 'active',
                'role' => 'charity',
            ],
            [
                'name' => 'مريض تجريبي',
                'email' => 'patient@athar.test',
                'password' => Hash::make('Password123!'),
                'phone' => '0990000004',
                'status' => 'active',
                'role' => 'patient',
            ],
            [
                'name' => 'متبرع تجريبي',
                'email' => 'donor@athar.test',
                'password' => Hash::make('Password123!'),
                'phone' => '0990000005',
                'status' => 'active',
                'role' => 'donor',
            ],
        ];

        foreach ($users as $userData) {
            $role = $roles->get($userData['role']);
            if (! $role) {
                continue;
            }

            User::firstOrCreate(
                ['email' => $userData['email']],
                [
                    'name' => $userData['name'],
                    'password' => $userData['password'],
                    'phone' => $userData['phone'],
                    'status' => $userData['status'],
                    'role_id' => $role->id,
                ]
            );
        }
    }
}
