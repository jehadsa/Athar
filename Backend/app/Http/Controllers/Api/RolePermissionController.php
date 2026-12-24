<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Permission;
use App\Models\Role;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;

class RolePermissionController extends Controller
{
    public function index(Role $role): JsonResponse
    {
        return response()->json($this->permissionsOf($role));
    }

    public function attach(Request $request, Role $role): JsonResponse
    {
        $data = $request->validate([
            'permission_ids'   => ['required', 'array', 'min:1'],
            'permission_ids.*' => ['integer', 'distinct', 'exists:permissions,id'],
        ]);

        $existing = DB::table('permission_role')
            ->where('role_id', $role->id)
            ->pluck('permission_id')
            ->all();

        $new = array_diff($data['permission_ids'], $existing);

        if ($new !== []) {
            DB::table('permission_role')->insert(
                array_map(
                    fn (int $id) => [
                        'role_id'       => $role->id,
                        'permission_id' => $id,
                    ],
                    $new
                )
            );
        }

        return response()->json($this->permissionsOf($role), 201);
    }

    public function sync(Request $request, Role $role): JsonResponse
    {
        $data = $request->validate([
            'permission_ids'   => ['present', 'array'],
            'permission_ids.*' => ['integer', 'distinct', 'exists:permissions,id'],
        ]);

        DB::transaction(function () use ($role, $data) {
            Role::whereKey($role->id)->lockForUpdate()->first();

            DB::table('permission_role')->where('role_id', $role->id)->delete();

            if ($data['permission_ids'] !== []) {
                DB::table('permission_role')->insert(
                    array_map(
                        fn (int $id) => [
                            'role_id'       => $role->id,
                            'permission_id' => $id,
                        ],
                        $data['permission_ids']
                    )
                );
            }
        });

        return response()->json($this->permissionsOf($role));
    }

    public function detach(Role $role, Permission $permission): JsonResponse|Response
    {
        $deleted = DB::table('permission_role')
            ->where('role_id', $role->id)
            ->where('permission_id', $permission->id)
            ->delete();

        if (! $deleted) {
            return response()->json(['message' => 'This permission is not assigned to the role.'], 404);
        }

        return response()->noContent();
    }

    private function permissionsOf(Role $role): Collection
    {
        return DB::table('permissions')
            ->join('permission_role', 'permissions.id', '=', 'permission_role.permission_id')
            ->where('permission_role.role_id', $role->id)
            ->select('permissions.id', 'permissions.name', 'permissions.description')
            ->get();
    }
}
