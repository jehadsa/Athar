<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\AuditLog;
use App\Models\FieldVerification;
use App\Models\MedicalCase;
use App\Services\NotificationService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Gate;

class FieldVerificationController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        Gate::authorize('viewAny', FieldVerification::class);

        $validated = $request->validate([
            'medical_case_id' => ['nullable', 'integer'],
            'per_page'        => ['nullable', 'integer', 'min:1', 'max:100'],
        ]);

        $query = FieldVerification::query()->latest('id')
            ->whereHas('medicalCase', fn ($q) => $q->relatedTo($request->user()));

        if (array_key_exists('medical_case_id', $validated) && $validated['medical_case_id'] !== null) {
            $query->where('medical_case_id', $validated['medical_case_id']);
        }

        return response()->json(
            $query->paginate($validated['per_page'] ?? 15)
        );
    }

    public function store(Request $request, NotificationService $notifications): JsonResponse
    {
        $data = $request->validate([
            'medical_case_id'    => ['required', 'integer', 'exists:medical_cases,id'],
            'verification_type'  => ['required', 'string', 'max:20'],
            'medical_approved'   => ['sometimes', 'boolean'],
            'financial_approved' => ['sometimes', 'boolean'],
            'notes'              => ['nullable', 'string'],
        ]);

        $case = MedicalCase::query()->findOrFail($data['medical_case_id']);

        Gate::authorize('create', [FieldVerification::class, $case]);

        if (array_key_exists('medical_approved', $data)) {
            Gate::authorize('approveMedical', [FieldVerification::class, $case]);
        }

        if (array_key_exists('financial_approved', $data)) {
            Gate::authorize('approveFinancial', [FieldVerification::class, $case]);
        }

        $verification = DB::transaction(function () use ($data, $request, $notifications, $case) {
            $verification = FieldVerification::create($data)->fresh();

            AuditLog::create([
                'user_id'     => $request->user()->id,
                'action'      => 'field_verification_recorded',
                'entity_type' => 'FieldVerification',
                'entity_id'   => $verification->id,
                'old_values'  => null,
                'new_values'  => $verification->only([
                    'medical_case_id',
                    'verification_type',
                    'medical_approved',
                    'financial_approved',
                ]),
                'ip_address'  => $request->ip(),
            ]);

            $notifications->notifyFieldVerificationRecorded(
                $case,
                $verification->verification_type,
                (bool) $verification->medical_approved,
                (bool) $verification->financial_approved
            );

            return $verification;
        });

        return response()->json($verification, 201);
    }

    public function show(FieldVerification $fieldVerification): JsonResponse
    {
        Gate::authorize('view', $fieldVerification);

        return response()->json($fieldVerification);
    }

    public function update(Request $request, FieldVerification $fieldVerification): JsonResponse
    {
        Gate::authorize('update', $fieldVerification);

        $data = $request->validate([
            'verification_type'  => ['sometimes', 'string', 'max:20'],
            'medical_approved'   => ['sometimes', 'boolean'],
            'financial_approved' => ['sometimes', 'boolean'],
            'notes'              => ['nullable', 'string'],
        ]);

        $case = $fieldVerification->medicalCase;

        if (array_key_exists('medical_approved', $data)) {
            Gate::authorize('approveMedical', [FieldVerification::class, $case]);
        }

        if (array_key_exists('financial_approved', $data)) {
            Gate::authorize('approveFinancial', [FieldVerification::class, $case]);
        }

        $fieldVerification->update($data);

        return response()->json($fieldVerification->fresh());
    }

    public function destroy(FieldVerification $fieldVerification): Response
    {
        Gate::authorize('delete', $fieldVerification);

        $fieldVerification->delete();

        return response()->noContent();
    }
}
