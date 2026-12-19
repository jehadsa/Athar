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
        $query = FinancialLedger::query()->latest();

        if ($request->filled('medical_case_id')) {
            $query->where('medical_case_id', $request->integer('medical_case_id'));
        }

        return response()->json($query->paginate(15));
    }

    public function show(FinancialLedger $financialLedger): JsonResponse
    {
        return response()->json($financialLedger);
    }
}