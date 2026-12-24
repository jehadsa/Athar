<?php

namespace Database\Seeders;

use App\Models\Role;
use Illuminate\Database\Seeder;

class RoleSeeder extends Seeder
{
    public function run(): void
    {
        $roles = [
            'admin' => 'مشرف النظام ومراقبة السجلات',
            'charity' => 'جمعية خيرية لإدارة الحالات والتقييم المالي',
            'medical_facility' => 'منشأة طبية لمتابعة الحالات والتحقق الميداني',
            'expert' => 'خبير طبي للمراجعة والتحقق الطبي',
            'patient' => 'مريض لمتابعة الحالة الطبية',
            'donor' => 'متبرع لدعم الحالات المعتمدة',
        ];

        foreach ($roles as $name => $description) {
            Role::query()->firstOrCreate(
                ['name' => $name],
                ['description' => $description]
            );
        }
    }
}
