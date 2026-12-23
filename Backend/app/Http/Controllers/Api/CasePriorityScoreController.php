<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\CasePriorityScore;
use App\Models\MedicalCase;
use App\Services\PriorityScoreService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class CasePriorityScoreController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'medical_case_id' => ['nullable', 'integer'],
            'per_page'        => ['nullable', 'integer', 'min:1', 'max:100'],
        ]);

        $query = CasePriorityScore::query()->latest('id');

        if (array_key_exists('medical_case_id', $validated) && $validated['medical_case_id'] !== null) {
            $query->where('medical_case_id', $validated['medical_case_id']);
        }

        return response()->json(
            $query->paginate($validated['per_page'] ?? 15)
        );
    }

    public function show(CasePriorityScore $casePriorityScore): JsonResponse
    {
        return response()->json($casePriorityScore->load('medicalCase'));
    }

    public function calculate(
        Request $request,
        MedicalCase $medicalCase,
        PriorityScoreService $priorityScoreService
    ): JsonResponse {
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
