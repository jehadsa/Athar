<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Patient;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Illuminate\Validation\Rule;

class PatientController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'per_page' => ['nullable', 'integer', 'min:1', 'max:100'],
        ]);

        if (isset($validated['per_page'])) {
            return response()->json(
                Patient::query()->latest('id')->paginate($validated['per_page'])
            );
        }

        return response()->json(Patient::all());
    }

    public function store(Request $request): JsonResponse
    {
        $data = $request->validate([
            'user_id'              => ['required', 'integer', 'exists:users,id', 'unique:patients,user_id'],
            'date_of_birth'        => ['required', 'date', 'before:today'],
            'gender'               => ['required', 'string', Rule::in(['male', 'female'])],
            'city'                 => ['required', 'string', 'max:100'],
            'address'              => ['required', 'string', 'max:255'],
            'guardian_relation'    => ['nullable', 'string', 'max:50'],
            'family_members_count' => ['sometimes', 'integer', 'min:0'],
            'monthly_income_range' => ['nullable', 'string', 'max:50'],
            'social_status'        => ['nullable', 'string', 'max:50'],
            'is_anonymized'        => ['sometimes', 'boolean'],
        ]);

        return response()->json(Patient::create($data), 201);
    }

    public function show(Patient $patient): JsonResponse
    {
        return response()->json($patient);
    }

    public function update(Request $request, Patient $patient): JsonResponse
    {
        $data = $request->validate([
            'date_of_birth'        => ['sometimes', 'date', 'before:today'],
            'gender'               => ['sometimes', 'string', Rule::in(['male', 'female'])],
            'city'                 => ['sometimes', 'string', 'max:100'],
            'address'              => ['sometimes', 'string', 'max:255'],
            'guardian_relation'    => ['nullable', 'string', 'max:50'],
            'family_members_count' => ['sometimes', 'integer', 'min:0'],
            'monthly_income_range' => ['nullable', 'string', 'max:50'],
            'social_status'        => ['nullable', 'string', 'max:50'],
            'is_anonymized'        => ['sometimes', 'boolean'],
        ]);

        $patient->update($data);

        return response()->json($patient->fresh());
    }

    public function destroy(Patient $patient): JsonResponse|Response
    {
        if ($patient->medicalCases()->exists()) {
            return response()->json(['message' => 'Cannot delete a patient that has medical cases.'], 409);
        }

        $patient->delete();

        return response()->noContent();
    }
}
