<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Permission;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Illuminate\Validation\Rule;

class PermissionController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'per_page' => ['nullable', 'integer', 'min:1', 'max:100'],
        ]);

        if (isset($validated['per_page'])) {
            return response()->json(
                Permission::query()->latest('id')->paginate($validated['per_page'])
            );
        }

        return response()->json(Permission::all());
    }

    public function store(Request $request): JsonResponse
    {
        $data = $request->validate([
            'name'        => ['required', 'string', 'max:100', 'unique:permissions,name'],
            'description' => ['nullable', 'string'],
        ]);

        return response()->json(Permission::create($data), 201);
    }

    public function show(Permission $permission): JsonResponse
    {
        return response()->json($permission);
    }

    public function update(Request $request, Permission $permission): JsonResponse
    {
        $data = $request->validate([
            'name'        => [
                'sometimes',
                'string',
                'max:100',
                Rule::unique('permissions', 'name')->ignore($permission->id),
            ],
            'description' => ['nullable', 'string'],
        ]);

        $permission->update($data);

        return response()->json($permission->fresh());
    }

    public function destroy(Permission $permission): JsonResponse|Response
    {
        if (method_exists($permission, 'roles') && $permission->roles()->exists()) {
            return response()->json([
                'message' => 'Cannot delete a permission that is assigned to roles.',
            ], 409);
        }

        $permission->delete();

        return response()->noContent();
    }
}
