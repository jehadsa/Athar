<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Database\QueryException;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\Gate;
use Illuminate\Validation\Rule;

class UserController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        Gate::authorize('viewAny', User::class);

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
        Gate::authorize('create', User::class);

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
        Gate::authorize('view', $user);

        return response()->json($user);
    }

    public function update(Request $request, User $user): JsonResponse
    {
        Gate::authorize('update', $user);

        $actor = $request->user();
        $isAdmin = $actor?->hasRole('admin') ?? false;

        $rules = [
            'name'     => ['sometimes', 'string', 'max:150'],
            'email'    => [
                'sometimes',
                'email',
                'max:255',
                Rule::unique('users', 'email')->ignore($user->id),
            ],
            'phone'    => ['nullable', 'string', 'max:30'],
            'password' => ['sometimes', 'string', 'min:8'],
        ];

        if ($isAdmin) {
            $rules['role_id'] = ['sometimes', 'integer', 'exists:roles,id'];
            $rules['status']  = ['sometimes', 'in:active,pending,suspended'];
        }

        $data = $request->validate($rules);

        $user->update($data);

        return response()->json($user->fresh());
    }

    public function destroy(Request $request, User $user): JsonResponse|Response
    {
        Gate::authorize('delete', $user);

        $actor = $request->user();
        if ($actor && $actor->id === $user->id) {
            return response()->json([
                'message' => 'You cannot delete your own account.',
            ], 422);
        }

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
