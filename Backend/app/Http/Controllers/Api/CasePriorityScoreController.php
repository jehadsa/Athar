<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\CasePriorityScore;
use App\Models\MedicalCase;
use App\Services\PriorityScoreService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;

class CasePriorityScoreController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        Gate::authorize('viewAny', CasePriorityScore::class);

        $validated = $request->validate([
            'medical_case_id' => ['nullable', 'integer', 'exists:medical_cases,id'],
            'per_page'        => ['nullable', 'integer', 'min:1', 'max:100'],
        ]);

        $user  = $request->user();
        $query = CasePriorityScore::query()->latest('id');

        if (! $user->hasRole('admin')) {
            if ($user->hasRole('charity')) {
                $charityIds = $user->charities()->pluck('charities.id');
                $query->whereHas('medicalCase', fn ($q) => $q->whereIn('charity_id', $charityIds));
            } elseif ($user->hasRole('medical_facility')) {
                $facilityIds = $user->medicalFacilities()->pluck('medical_facilities.id');
                $query->whereHas('medicalCase', fn ($q) => $q->whereIn('medical_facility_id', $facilityIds));
            } else {
                abort(403);
            }
        }

        if (array_key_exists('medical_case_id', $validated) && $validated['medical_case_id'] !== null) {
            $query->where('medical_case_id', $validated['medical_case_id']);
        }

        return response()->json(
            $query->paginate($validated['per_page'] ?? 15)
        );
    }

    public function show(CasePriorityScore $casePriorityScore): JsonResponse
    {
        Gate::authorize('view', $casePriorityScore);

        return response()->json($casePriorityScore->load('medicalCase'));
    }

    public function calculate(
        Request $request,
        MedicalCase $medicalCase,
        PriorityScoreService $priorityScoreService
    ): JsonResponse {
        Gate::authorize('calculate', [CasePriorityScore::class, $medicalCase]);

        $data = $request->validate([
            'severity_score' => ['required', 'integer', 'between:1,10'],
            'urgency_score'  => ['required', 'integer', 'between:1,10'],
            'social_score'   => ['required', 'integer', 'between:1,10'],
        ]);

        $total = $priorityScoreService->calculateTotal(
            (int) $data['severity_score'],
            (int) $data['urgency_score'],
            (int) $data['social_score']
        );

        $score = CasePriorityScore::create([
            'medical_case_id'   => $medicalCase->id,
            'severity_score'    => $data['severity_score'],
            'urgency_score'     => $data['urgency_score'],
            'social_score'      => $data['social_score'],
            'total_score'       => $total,
            'algorithm_version' => PriorityScoreService::ALGORITHM_VERSION,
            'calculated_at'     => now(),
        ]);

        return response()->json($score->load('medicalCase'), 201);
    }
}
