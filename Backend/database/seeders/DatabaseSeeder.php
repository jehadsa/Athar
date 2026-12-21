<?php

namespace Database\Seeders;

use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    use WithoutModelEvents;

    /**
     * Seed the application's database.
     */
    public function run(): void
    {
      $this->call([
            RoleSeeder::class,
            CaseCategorySeeder::class,

            // 2. المستخدمون والصلاحيات
            AdminSeeder::class,
            UserSeeder::class,
            RolePermissionSeeder::class,

            // 3. ملفات المستخدمين المرتبطة بـ user_id
            PatientSeeder::class,
            DonorSeeder::class,
            ExpertSeeder::class,

            // 4. الجهات والمرافق والربط الوسيط
            CharitySeeder::class,
            MedicalFacilitySeeder::class,
     ]);
    }

}
