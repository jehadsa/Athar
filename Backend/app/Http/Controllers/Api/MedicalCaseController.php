<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\MedicalCase;
use App\Models\AuditLog;
use App\Services\NotificationService;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;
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

    public function store(Request $request, NotificationService $notifications): JsonResponse
    {
        Gate::authorize('create', MedicalCase::class);

        $data = $request->validate([
            'title'               => ['required', 'string', 'max:255'],
            'description'         => ['nullable', 'string'],
            'diagnosis'           => ['required', 'string', 'max:255'],
            'treatment_type'      => ['required', 'string', 'max:30'],
            'case_category_id'    => ['required', 'integer', 'exists:case_categories,id'],
            'patient_id'          => ['required', 'integer', 'exists:patients,id'],
            'source_type'         => ['required', 'in:patient,charity,medical_facility'],
            'charity_id'          => ['required_if:source_type,charity', 'nullable', 'integer', 'exists:charities,id'],
            'medical_facility_id' => ['required', 'integer', 'exists:medical_facilities,id'],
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

             $case = DB::transaction(function () use ($data, $request, $notifications) {
         $case = MedicalCase::create($data)->fresh();

         AuditLog::create([
             'user_id'     => $request->user()->id,
             'action'      => 'case_created',
             'entity_type' => 'MedicalCase',
             'entity_id'   => $case->id,
             'old_values'  => null,
             'new_values'  => $case->only([
                 'case_number',
                 'title',
                 'patient_id',
                 'source_type',
                 'required_amount',
                 'verification_status',
                 'funding_status',
             ]),
             'ip_address'  => $request->ip(),
         ]);

         $notifications->notifyCaseCreated($case);

         return $case;
     });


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
        public function updateVerificationStatus(
        Request $request,
        MedicalCase $medicalCase,
        NotificationService $notifications
    ): JsonResponse {
        $data = $request->validate([
            'status'           => ['required', 'string', Rule::in(array_keys(MedicalCase::VERIFICATION_TRANSITIONS))],
            'rejection_reason' => ['required_if:status,rejected,needs_revision', 'nullable', 'string', 'max:1000'],
        ]);

        // صلاحيات الأدوار تتولاها طبقة Middleware / Policy الخاصة ببقية الفريق
        $current = $medicalCase->verification_status ?? 'pending';
        $target  = $data['status'];

        if ($current === $target) {
            return response()->json(['message' => 'الحالة الحالية هي نفس الحالة المطلوبة.'], 422);
        }

        $allowedTargets = MedicalCase::VERIFICATION_TRANSITIONS[$current] ?? [];

        if (! in_array($target, $allowedTargets, true)) {
            return response()->json([
                'message'         => "لا يمكن الانتقال من '{$current}' إلى '{$target}'.",
                'allowed_targets' => $allowedTargets,
            ], 422);
        }

        $updateData = ['verification_status' => $target];

        if ($target === 'approved') {
            $updateData['published_at']     = $medicalCase->published_at ?? now();
            $updateData['rejection_reason'] = null;
            if ($medicalCase->funding_status === 'pending' || $medicalCase->funding_status === null) {
                $updateData['funding_status'] = 'open';
            }
        } elseif (in_array($target, ['rejected', 'needs_revision'], true)) {
            $updateData['rejection_reason'] = $data['rejection_reason'];
        } elseif ($target === 'pending') {
            $updateData['rejection_reason'] = null;
        }

        $oldValues = $medicalCase->only(array_keys($updateData));

        DB::transaction(function () use ($medicalCase, $updateData, $oldValues, $request, $notifications, $target, $data) {
            $medicalCase->update($updateData);

            AuditLog::create([
                'user_id'     => $request->user()->id,
                'action'      => 'verification_status_changed',
                'entity_type' => 'MedicalCase',
                'entity_id'   => $medicalCase->id,
                'old_values'  => $oldValues,
                'new_values'  => $updateData,
                'ip_address'  => $request->ip(),
            ]);

            $notifications->notifyVerificationChanged(
                $medicalCase,
                $target,
                $data['rejection_reason'] ?? null
            );
        });

        return response()->json($medicalCase->fresh());
    }

    public function updateFundingStatus(Request $request, MedicalCase $medicalCase): JsonResponse
    {
        $data = $request->validate([
            'status' => ['required', 'string', Rule::in(array_keys(MedicalCase::FUNDING_TRANSITIONS))],
        ]);

        $current = $medicalCase->funding_status ?? 'pending';
        $target  = $data['status'];

        if ($current === $target) {
            return response()->json(['message' => 'حالة التمويل الحالية هي نفسها المطلوبة.'], 422);
        }

        if (in_array($target, MedicalCase::SYSTEM_FUNDING_STATUSES, true)) {
            return response()->json(['message' => 'هذه الحالة تتغيّر تلقائياً عند إتمام التبرعات فقط.'], 422);
        }

        $allowedTargets = MedicalCase::FUNDING_TRANSITIONS[$current] ?? [];

        if (! in_array($target, $allowedTargets, true)) {
            return response()->json([
                'message'         => "لا يمكن الانتقال في التمويل من '{$current}' إلى '{$target}'.",
                'allowed_targets' => $allowedTargets,
            ], 422);
        }

        if ($target === 'open' && $medicalCase->verification_status !== 'approved') {
            return response()->json(['message' => 'لا يمكن فتح التمويل قبل اعتماد الحالة طبياً.'], 422);
        }

        $oldValues = ['funding_status' => $current];
        $newValues = ['funding_status' => $target];

        DB::transaction(function () use ($medicalCase, $newValues, $oldValues, $request) {
            $medicalCase->update($newValues);

            AuditLog::create([
                'user_id'     => $request->user()->id,
                'action'      => 'funding_status_changed',
                'entity_type' => 'MedicalCase',
                'entity_id'   => $medicalCase->id,
                'old_values'  => $oldValues,
                'new_values'  => $newValues,
                'ip_address'  => $request->ip(),
            ]);
        });

        return response()->json($medicalCase->fresh());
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
