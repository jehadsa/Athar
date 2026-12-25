<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Patient;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\Gate;
use Illuminate\Validation\Rule;

class PatientController extends Controller
{
    private function isPrivilegedPatientUser(User $user): bool
    {
        return $user->hasRole('admin')
            || $user->charities()->exists()
            || $user->medicalFacilities()->exists()
            || $user->expert()->exists();
    }

    public function index(Request $request): JsonResponse
    {
        Gate::authorize('viewAny', Patient::class);

        $validated = $request->validate([
            'per_page' => ['nullable', 'integer', 'min:1', 'max:100'],
        ]);

        $user = $request->user();
        $query = Patient::query()->latest('id');

        if (! $this->isPrivilegedPatientUser($user)) {
            $query->where('user_id', $user->id);
        }

        if (isset($validated['per_page'])) {
            return response()->json($query->paginate($validated['per_page']));
        }

        return response()->json($query->get());
    }

    public function store(Request $request): JsonResponse
    {
        Gate::authorize('create', Patient::class);

        $user = $request->user();
        $isPrivileged = $this->isPrivilegedPatientUser($user);

        $data = $request->validate([
            'user_id'              => [
                $isPrivileged ? 'required' : 'nullable',
                'integer',
                'exists:users,id',
                Rule::when($isPrivileged, [Rule::unique('patients', 'user_id')]),
            ],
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

        if (! $isPrivileged) {
            if ($user->patient()->exists()) {
                return response()->json(['message' => 'Patient profile already exists for this account.'], 409);
            }

            $data['user_id'] = $user->id;
        }

        return response()->json(Patient::create($data), 201);
    }

    public function show(Patient $patient): JsonResponse
    {
        Gate::authorize('view', $patient);

        return response()->json($patient);
    }

    public function update(Request $request, Patient $patient): JsonResponse
    {
        Gate::authorize('update', $patient);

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
        Gate::authorize('delete', $patient);

        if ($patient->medicalCases()->exists()) {
            return response()->json(['message' => 'Cannot delete a patient that has medical cases.'], 409);
        }

        $patient->delete();

        return response()->noContent();
    }
}
