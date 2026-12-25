<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\FinancialLedger;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;

class FinancialLedgerController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        Gate::authorize('viewAny', FinancialLedger::class);

       $validated = $request->validate([
      'medical_case_id' => ['nullable', 'integer', 'exists:medical_cases,id'],
     'per_page'        => ['nullable', 'integer', 'min:1', 'max:100'],
     ]);

        $user  = $request->user();
        $query = FinancialLedger::query()->latest('id');

        if (! $user->hasRole('admin')) {
            if ($user->hasRole('charity')) {
                $charityIds = $user->charities()->pluck('charities.id');
                $query->whereHas('medicalCase', fn ($q) => $q->whereIn('charity_id', $charityIds));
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

    public function show(FinancialLedger $financialLedger): JsonResponse
    {
        Gate::authorize('view', $financialLedger);

        return response()->json($financialLedger->load('medicalCase'));
    }
}
