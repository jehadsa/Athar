<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\CasePriorityScore;
use App\Models\MedicalCase;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class CasePriorityScoreController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $query = CasePriorityScore::query()->latest('id');

        if ($request->filled('medical_case_id')) {
            $query->where('medical_case_id', $request->integer('medical_case_id'));
        }

        return response()->json($query->paginate(15));
    }

    public function show(CasePriorityScore $casePriorityScore): JsonResponse
    {
        return response()->json($casePriorityScore);
    }

    public function calculate(Request $request, MedicalCase $medicalCase): JsonResponse
    {
        $data = $request->validate([
            'severity_score' => ['required', 'integer', 'between:1,10'],
            'urgency_score'  => ['required', 'integer', 'between:1,10'],
            'social_score'   => ['required', 'integer', 'between:1,10'],
        ]);

        $total = round(
            ($data['severity_score'] * 0.4)
            + ($data['urgency_score'] * 0.4)
            + ($data['social_score'] * 0.2),
            2
        );

        $score = CasePriorityScore::create([
            'medical_case_id'   => $medicalCase->id,
            'severity_score'    => $data['severity_score'],
            'urgency_score'     => $data['urgency_score'],
            'social_score'      => $data['social_score'],
            'total_score'       => $total,
            'algorithm_version' => 'v1',
            'calculated_at'     => now(),
        ]);

        return response()->json($score->load('medicalCase'), 201);
    }
}
