<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Role;
use App\Models\User;
use Illuminate\Database\QueryException;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Illuminate\Validation\Rule;

class UserController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'per_page' => ['nullable', 'integer', 'min:1', 'max:100'],
        ]);

        if (isset($validated['per_page'])) {
            return response()->json(
                User::query()->latest('id')->paginate($validated['per_page'])
            );
        }

        return response()->json(User::all());
    }

    public function store(Request $request): JsonResponse
    {
        $data = $request->validate([
            'role_id'  => ['required', 'integer', 'exists:roles,id'],
            'name'     => ['required', 'string', 'max:150'],
            'email'    => ['required', 'email', 'max:255', 'unique:users,email'],
            'phone'    => ['nullable', 'string', 'max:30'],
            'password' => ['required', 'string', 'min:8'],
            'status'   => ['sometimes', 'in:active,pending,suspended'],
        ]);

        $data['status'] = $data['status'] ?? 'active';

        return response()->json(User::create($data), 201);
    }

    public function show(User $user): JsonResponse
    {
        return response()->json($user);
    }

    public function update(Request $request, User $user): JsonResponse
    {
        $data = $request->validate([
            'role_id'  => ['sometimes', 'integer', 'exists:roles,id'],
            'name'     => ['sometimes', 'string', 'max:150'],
            'email'    => [
                'sometimes',
                'email',
                'max:255',
                Rule::unique('users', 'email')->ignore($user->id),
            ],
            'phone'    => ['nullable', 'string', 'max:30'],
            'password' => ['sometimes', 'string', 'min:8'],
            'status'   => ['sometimes', 'in:active,pending,suspended'],
        ]);

        $user->update($data);

        return response()->json($user->fresh());
    }

    public function destroy(User $user): JsonResponse|Response
    {
        try {
            $user->delete();
        } catch (QueryException) {
            return response()->json([
                'message' => 'Cannot delete a user that is linked to other records.',
            ], 409);
        }

        return response()->noContent();
    }

}
