<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\Api\StoreCaseUpdateRequest;
use App\Http\Requests\Api\UpdateCaseUpdateRequest;
use App\Models\CaseUpdate;
use App\Models\MedicalCase;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\Gate;

class CaseUpdateController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        Gate::authorize('viewAny', CaseUpdate::class);

        $validated = $request->validate([
            'medical_case_id' => ['nullable', 'integer', 'exists:medical_cases,id'],
            'per_page'        => ['nullable', 'integer', 'min:1', 'max:100'],
        ]);

        $user  = $request->user();
        $query = CaseUpdate::query()
            ->with(['medicalCase.patient', 'user'])
            ->latest();

        if (! $user->hasRole('admin')) {
            if ($user->hasRole('charity')) {
                $charityIds = $user->charities()->pluck('charities.id');
                $query->whereHas('medicalCase', fn ($q) => $q->whereIn('charity_id', $charityIds));
            } elseif ($user->hasRole('medical_facility')) {
                $facilityIds = $user->medicalFacilities()->pluck('medical_facilities.id');
                $query->whereHas('medicalCase', fn ($q) => $q->whereIn('medical_facility_id', $facilityIds));
            } elseif ($user->hasRole('patient')) {
                $query->whereHas('medicalCase.patient', fn ($q) => $q->where('user_id', $user->id));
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

    public function store(StoreCaseUpdateRequest $request): JsonResponse
    {
        $data = $request->validated();

        $medicalCase = MedicalCase::findOrFail($data['medical_case_id']);
        Gate::authorize('create', [CaseUpdate::class, $medicalCase]);

        $data['user_id'] = $request->user()->id;

        $caseUpdate = CaseUpdate::create($data);

        return response()->json($caseUpdate->load(['medicalCase', 'user']), 201);
    }

    public function update(UpdateCaseUpdateRequest $request, CaseUpdate $caseUpdate): JsonResponse
    {
        Gate::authorize('update', $caseUpdate);

        $caseUpdate->update($request->validated());

        return response()->json($caseUpdate->fresh()->load(['medicalCase', 'user']));
    }

    public function show(CaseUpdate $caseUpdate): JsonResponse
    {
        Gate::authorize('view', $caseUpdate);

        return response()->json($caseUpdate->load(['medicalCase.patient', 'user']));
    }



    public function destroy(CaseUpdate $caseUpdate): Response
    {
        Gate::authorize('delete', $caseUpdate);

        $caseUpdate->delete();

        return response()->noContent();
    }
}
