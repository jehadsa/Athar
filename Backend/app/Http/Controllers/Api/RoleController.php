<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Role;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Illuminate\Validation\Rule;

class RoleController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'per_page' => ['nullable', 'integer', 'min:1', 'max:100'],
        ]);

        if (isset($validated['per_page'])) {
            return response()->json(
                Role::query()->latest('id')->paginate($validated['per_page'])
            );
        }

        return response()->json(Role::all());
    }

    public function store(Request $request): JsonResponse
    {
        $data = $request->validate([
            'name'        => ['required', 'string', 'max:50', 'unique:roles,name'],
            'description' => ['nullable', 'string'],
        ]);

        return response()->json(Role::create($data), 201);
    }

    public function show(Role $role): JsonResponse
    {
        return response()->json($role);
    }

    public function update(Request $request, Role $role): JsonResponse
    {
        $data = $request->validate([
            'name'        => [
                'sometimes',
                'string',
                'max:50',
                Rule::unique('roles', 'name')->ignore($role->id),
            ],
            'description' => ['nullable', 'string'],
        ]);

        $role->update($data);

        return response()->json($role->fresh());
    }

    public function destroy(Role $role): JsonResponse|Response
    {
        if ($role->users()->exists()) {
            return response()->json(['message' => 'Cannot delete a role that has users.'], 409);
        }

        $role->delete();

        return response()->noContent();
    }
}
