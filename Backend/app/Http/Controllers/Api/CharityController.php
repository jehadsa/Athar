<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Charity;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class CharityController extends Controller
{
    public function index(): JsonResponse
    {
        return response()->json(Charity::all());
    }

    public function store(Request $request): JsonResponse
    {
        $data = $request->validate([
            'name'                => ['required', 'string', 'max:255'],
            'registration_number' => ['required', 'string', 'max:255', 'unique:charities,registration_number'],
            'phone'               => ['required', 'string', 'max:255'],
            'email'               => ['nullable', 'email', 'max:255', 'unique:charities,email'],
            'address'             => ['nullable', 'string', 'max:255'],
            'license_file'        => ['nullable', 'string', 'max:500'],
            'verification_status' => ['sometimes', 'string', 'max:20'],
        ]);

        return response()->json(Charity::create($data), 201);
    }

    public function show(Charity $charity): JsonResponse
    {
        return response()->json($charity);
    }

    public function update(Request $request, Charity $charity): JsonResponse
    {
        $data = $request->validate([
            'name'                => ['sometimes', 'string', 'max:255'],
            'registration_number' => ['sometimes', 'string', 'max:255', 'unique:charities,registration_number,' . $charity->id],
            'phone'               => ['sometimes', 'string', 'max:255'],
            'email'               => ['nullable', 'email', 'max:255', 'unique:charities,email,' . $charity->id],
            'address'             => ['nullable', 'string', 'max:255'],
            'license_file'        => ['nullable', 'string', 'max:500'],
            'verification_status' => ['sometimes', 'string', 'max:20'],
        ]);

        $charity->update($data);

        return response()->json($charity);
    }

    public function destroy(Charity $charity): JsonResponse
    {
        if ($charity->medicalCases()->exists()) {
            return response()->json(['message' => 'Cannot delete a charity that has medical cases.'], 409);
        }

        $charity->delete();

        return response()->json(null, 204);
    }
}