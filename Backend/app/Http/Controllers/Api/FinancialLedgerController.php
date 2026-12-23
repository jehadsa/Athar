<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\FinancialLedger;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class FinancialLedgerController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'medical_case_id' => ['nullable', 'integer'],
            'per_page'        => ['nullable', 'integer', 'min:1', 'max:100'],
        ]);

        $query = FinancialLedger::query()->latest('id');

        if (array_key_exists('medical_case_id', $validated) && $validated['medical_case_id'] !== null) {
            $query->where('medical_case_id', $validated['medical_case_id']);
        }

        return response()->json(
            $query->paginate($validated['per_page'] ?? 15)
        );
    }

    public function show(FinancialLedger $financialLedger): JsonResponse
    {
        return response()->json($financialLedger->load('medicalCase'));
    }
}
