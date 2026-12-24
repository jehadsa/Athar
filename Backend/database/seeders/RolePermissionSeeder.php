<?php

namespace Database\Seeders;

use App\Models\Permission;
use App\Models\Role;
use Illuminate\Database\Seeder;

class RolePermissionSeeder extends Seeder
{
    public function run(): void
    {
        $permissions = [
            'manage_users' => 'إدارة حسابات المستخدمين',
            'manage_roles' => 'إدارة الأدوار والصلاحيات',
            'view_audit_logs' => 'الاطلاع على سجلات المراقبة',
            'create_case' => 'إنشاء حالة طبية',
            'update_case' => 'تعديل بيانات حالة طبية',
            'view_cases' => 'عرض الحالات الطبية',
            'approve_case' => 'اعتماد الحالات الطبية',
            'verify_case_field' => 'تنفيذ التحقق الميداني',
            'review_case_medically' => 'المراجعة الطبية للحالة',
            'make_donation' => 'تنفيذ تبرع',
            'view_donations' => 'عرض التبرعات',
            'view_financial_ledgers' => 'الاطلاع على الدفاتر المالية',
        ];

        $permissionIds = [];
        foreach ($permissions as $name => $description) {
            $permission = Permission::query()->firstOrCreate(
                ['name' => $name],
                ['description' => $description]
            );
            $permissionIds[$name] = $permission->id;
        }

        $map = [
            'admin' => array_keys($permissions),
            'charity' => ['create_case', 'update_case', 'view_cases', 'verify_case_field', 'view_donations'],
            'medical_facility' => ['view_cases', 'verify_case_field', 'review_case_medically'],
            'expert' => ['view_cases', 'review_case_medically'],
            'patient' => ['view_cases'],
            'donor' => ['view_cases', 'make_donation', 'view_donations'],
        ];

        foreach ($map as $roleName => $rolePermissions) {
            $role = Role::query()->where('name', $roleName)->first();
            if (! $role) {
                continue;
            }

            $ids = array_values(array_filter(
                array_map(fn (string $name) => $permissionIds[$name] ?? null, $rolePermissions)
            ));

            $role->permissions()->syncWithoutDetaching($ids);
        }
    }
}
