<?php

namespace Database\Seeders;

use App\Models\Role;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class AdminSeeder extends Seeder
{
    public function run(): void
    {
        // 1. جلب دور الأدمن (أو إنشاؤه لو مش موجود احتياطاً)
        $adminRole = Role::firstOrCreate(
            ['name' => 'admin'],
            ['description' => 'مشرف النظام ومراقبة السجلات']
        );

        // 2. إنشاء حساب الأدمن إذا لم يكن موجوداً بنفس الإيميل
        User::firstOrCreate(
            ['email' => 'admin@athar.com'],
            [
                'role_id' => $adminRole->id,
                'name' => 'System Admin',
                'phone' => '0900000000',
                'password' => Hash::make('password123'),
                'status' => 'active',
                'email_verified_at' => now(),
            ]
        );
    }
}
