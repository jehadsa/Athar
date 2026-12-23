<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\FieldVerification;
use App\Models\AuditLog;
use App\Models\MedicalCase;
use App\Services\NotificationService;
use Illuminate\Support\Facades\DB;

use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class FieldVerificationController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $query = FieldVerification::query()->latest('id');
        if ($request->filled('medical_case_id')) {
            $query->where('medical_case_id', $request->integer('medical_case_id'));
        }

        return response()->json($query->paginate(15));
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

        $data['verified_at'] = now();

        $verification = DB::transaction(function () use ($data, $request, $notifications) {
            $verification = FieldVerification::create($data)->fresh();
            $case         = MedicalCase::findOrFail($data['medical_case_id']);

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
        return response()->json($fieldVerification);
    }

    public function update(Request $request, FieldVerification $fieldVerification): JsonResponse
    {
        $data = $request->validate([
            'verification_type'  => ['sometimes', 'string', 'max:20'],
            'medical_approved'   => ['sometimes', 'boolean'],
            'financial_approved' => ['sometimes', 'boolean'],
            'notes'              => ['nullable', 'string'],
        ]);

        $fieldVerification->update($data);

        return response()->json($fieldVerification);
    }

    public function destroy(FieldVerification $fieldVerification): JsonResponse
    {
        $fieldVerification->delete();

        return response()->json(null, 204);
    }
}
