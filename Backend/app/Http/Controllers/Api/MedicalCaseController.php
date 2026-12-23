<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\MedicalCase;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Str;

class MedicalCaseController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        Gate::authorize('viewAny', MedicalCase::class);

        $validated = $request->validate([
            'per_page' => ['nullable', 'integer', 'min:1', 'max:100'],
        ]);

        return response()->json(
            MedicalCase::with('caseCategory')
                ->latest('id')
                ->paginate($validated['per_page'] ?? 15)
        );
    }

     public function store(Request $request): JsonResponse
    {
        Gate::authorize('create', MedicalCase::class);

        $data = $request->validate([
            'title'               => ['required', 'string', 'max:255'],
            'description'         => ['nullable', 'string'],
            'diagnosis'           => ['nullable', 'string', 'max:255'],
            'treatment_type'      => ['nullable', 'string', 'max:30'],
            'case_category_id'    => ['required', 'integer', 'exists:case_categories,id'],
            'patient_id'          => ['required', 'integer', 'exists:patients,id'],
            'source_type'         => ['required', 'in:patient,charity,medical_facility'],
            'charity_id'          => ['required_if:source_type,charity', 'nullable', 'integer', 'exists:charities,id'],
            'medical_facility_id' => ['required_if:source_type,medical_facility', 'nullable', 'integer', 'exists:medical_facilities,id'],
            'required_amount'     => ['required', 'numeric', 'min:1', 'max:99999999.99'],
            'deadline'            => ['nullable', 'date', 'after:today'],
        ]);

        $user = $request->user();

        $isPrivileged = $user->hasRole('admin')
            || $user->medicalFacilities()->exists()
            || $user->charities()->exists();

        if (! $isPrivileged) {
            $patientId = $user->patient?->id;

            if (! $patientId) {
                return response()->json([
                    'message' => 'No patient profile is linked to this account.',
                ], 422);
            }

            $data['patient_id'] = $patientId;
        }

        do {
            $caseNumber = 'CASE-' . strtoupper(Str::random(10));
        } while (MedicalCase::where('case_number', $caseNumber)->exists());

        $data['case_number'] = $caseNumber;

        $case = MedicalCase::create($data);

        return response()->json($case->load('caseCategory'), 201);
    }

    public function show(MedicalCase $medicalCase): JsonResponse
    {
        Gate::authorize('view', $medicalCase);

        return response()->json($medicalCase->load('caseCategory'));
    }

    public function update(Request $request, MedicalCase $medicalCase): JsonResponse
    {
        Gate::authorize('update', $medicalCase);

        $data = $request->validate([
            'title'               => ['sometimes', 'string', 'max:255'],
            'description'         => ['nullable', 'string'],
            'diagnosis'           => ['nullable', 'string', 'max:255'],
            'treatment_type'      => ['nullable', 'string', 'max:30'],
            'case_category_id'    => ['sometimes', 'integer', 'exists:case_categories,id'],
            'required_amount'     => ['sometimes', 'numeric', 'min:1', 'max:99999999.99'],
            'deadline'            => ['nullable', 'date', 'after:today'],
            'verification_status' => ['sometimes', 'in:pending,verified,rejected'],
            'rejection_reason'    => ['nullable', 'string', 'max:500'],
        ]);

        if (array_key_exists('verification_status', $data)) {
            Gate::authorize('changeVerificationStatus', $medicalCase);
        }

        if (
            array_key_exists('required_amount', $data)
            && (float) $data['required_amount'] < (float) $medicalCase->collected_amount
        ) {
            return response()->json([
                'message' => 'Required amount cannot be less than the already collected amount.',
            ], 422);
        }

        $medicalCase->update($data);

        return response()->json($medicalCase->fresh()->load('caseCategory'));
    }

    public function destroy(MedicalCase $medicalCase): JsonResponse|Response
    {
        Gate::authorize('delete', $medicalCase);

        if ($medicalCase->donations()->exists()) {
            return response()->json(['message' => 'Cannot delete a case that has donations.'], 409);
        }

        $medicalCase->delete();

        return response()->noContent();
    }
}
