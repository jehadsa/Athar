<?php

namespace App\Http\Controllers\Api;

use Illuminate\Support\Arr;
use Illuminate\Support\Facades\DB;

use App\Http\Controllers\Controller;
use App\Models\Role;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;

class AuthController extends Controller
{
    public function register(Request $request): JsonResponse
    {
        $data = $request->validate([
            'name'     => ['required', 'string', 'max:150'],
            'email'    => ['required', 'email', 'max:255', 'unique:users,email'],
            'phone'    => ['nullable', 'string', 'max:30'],
            'password' => ['required', 'string', 'min:8', 'confirmed'],
            'role'     => ['required', 'in:patient,donor'],
            'date_of_birth' => ['required_if:role,patient', 'date', 'before:today'],
            'gender'        => ['required_if:role,patient', 'in:male,female'],
            'city'          => ['required_if:role,patient', 'string', 'max:100'],
            'address'       => ['required_if:role,patient', 'string', 'max:255'],
        ]);

        $email = strtolower(trim($data['email']));
        $role = Role::where('name', $data['role'])->firstOrFail();

        $user = DB::transaction(function () use ($data, $email, $role) {
            $user = User::create([
                'role_id'  => $role->id,
                'name'     => $data['name'],
                'email'    => $email,
                'phone'    => $data['phone'] ?? null,
                'password' => $data['password'],
                'status'   => 'active',
            ]);

            if ($data['role'] === 'patient') {
                $user->patient()->create(Arr::only($data, ['date_of_birth', 'gender', 'city', 'address']));
            } else {
                $user->donor()->create();
            }

            return $user;
        });

        return response()->json([
            'user'  => $user->load('role'),
            'token' => $user->createToken('api-token')->plainTextToken,
        ], 201);
    }

    public function login(Request $request): JsonResponse
    {
        $data = $request->validate([
            'email'    => ['required', 'email'],
            'password' => ['required', 'string'],
        ]);

        $email = strtolower(trim($data['email']));
        $user = User::where('email', $email)->first();

        if (! $user || ! Hash::check($data['password'], $user->password)) {
            return response()->json(['message' => 'Invalid credentials.'], 401);
        }

        if ($user->status !== 'active') {
            return response()->json(['message' => 'Account is not active.'], 403);
        }

        return response()->json([
            'user'  => $user->load('role'),
            'token' => $user->createToken('api-token')->plainTextToken,
        ]);
    }

    public function me(Request $request): JsonResponse
    {
        return response()->json($request->user()?->load('role'));
    }

    public function logout(Request $request): JsonResponse
    {
        $token = $request->user()?->currentAccessToken();

        if ($token) {
            $token->delete();
        }

        return response()->json(['message' => 'Logged out.']);
    }
}
