<?php

namespace Database\Seeders;

use App\Models\Permission;
use App\Models\Role;
use Illuminate\Database\Seeder;

class RolePermissionSeeder extends Seeder
{
    public function run(): void
    {
        $permissionsData = [
            ['name' => 'manage_users', 'description' => 'إدارة المستخدمين والأدوار'],
            ['name' => 'manage_categories', 'description' => 'إدارة تصنيفات الحالات الطبية'],
            ['name' => 'create_case', 'description' => 'إنشاء حالة طبية جديدة'],
            ['name' => 'review_case', 'description' => 'مراجعة الحالات الطبية'],
            ['name' => 'donate_case', 'description' => 'التبرع والتفاعل مع الحالات'],
        ];

        $permissions = [];
        foreach ($permissionsData as $perm) {
            $permissions[$perm['name']] = Permission::firstOrCreate(
                ['name' => $perm['name']],
                ['description' => $perm['description']]
            );
        }

        $rolesMap = [
            'admin' => [
                'description' => 'مدير النظام',
                'permissions' => ['manage_users', 'manage_categories', 'create_case', 'review_case', 'donate_case'],
            ],
            'reviewer' => [
                'description' => 'مراجع طبي / مختص',
                'permissions' => ['review_case'],
            ],
            'charity' => [
                'description' => 'جمعية طبية',
                'permissions' => ['create_case', 'review_case'],
            ],
            'patient' => [
                'description' => 'مريض / مستفيد',
                'permissions' => ['create_case'],
            ],
            'donor' => [
                'description' => 'متبرع',
                'permissions' => ['donate_case'],
            ],
        ];

        foreach ($rolesMap as $roleName => $data) {
            $role = Role::firstOrCreate(
                ['name' => $roleName],
                ['description' => $data['description']]
            );

            $permissionIds = collect($data['permissions'])
                ->map(fn ($permName) => $permissions[$permName]->id)
                ->all();

            $role->permissions()->sync($permissionIds);
        }
    }
}
