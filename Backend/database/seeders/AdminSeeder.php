<?php

namespace Database\Seeders;

use App\Models\Role;
use App\Models\User;
use Illuminate\Database\Seeder;

class AdminSeeder extends Seeder
{
    public function run(): void
    {
        foreach (['admin', 'patient', 'donor', 'doctor'] as $name) {
            Role::firstOrCreate(['name' => $name]);
        }

        User::firstOrCreate(
            ['email' => 'admin@athar.test'],
            [
                'role_id'  => Role::where('name', 'admin')->value('id'),
                'name'     => 'Admin',
                'password' => 'Admin@12345',
                'status'   => 'active',
            ]
        );
    }
}
