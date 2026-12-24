<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\Api\StoreMedicalFacilityRequest;
use App\Http\Requests\Api\UpdateMedicalFacilityRequest;
use App\Models\MedicalFacility;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Gate;

class MedicalFacilityController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        Gate::authorize('viewAny', MedicalFacility::class);

        $validated = $request->validate([
            'per_page' => ['nullable', 'integer', 'min:1', 'max:100'],
        ]);

        $query = MedicalFacility::query()->latest('id');
        $user = $request->user();
         if (! $user?->hasRole('admin'))
         {
            $facilityIds = DB::table('medical_facility_user')
                ->where('user_id', $user?->id)
                ->pluck('medical_facility_id');

            $query->whereIn('id', $facilityIds);
        }

        if (isset($validated['per_page'])) {
            return response()->json($query->paginate($validated['per_page']));
        }

        return response()->json($query->get());
    }

    public function store(StoreMedicalFacilityRequest $request): JsonResponse
    {
        Gate::authorize('create', MedicalFacility::class);

        $data = $request->validated();

        return response()->json(MedicalFacility::create($data), 201);
    }

    public function show(MedicalFacility $medicalFacility): JsonResponse
    {
        Gate::authorize('view', $medicalFacility);

        return response()->json($medicalFacility);
    }

    public function update(UpdateMedicalFacilityRequest $request, MedicalFacility $medicalFacility): JsonResponse
    {
        Gate::authorize('update', $medicalFacility);

        $data = $request->validated();

        $medicalFacility->update($data);

        return response()->json($medicalFacility->fresh());
    }

    public function destroy(MedicalFacility $medicalFacility): JsonResponse|Response
    {
        Gate::authorize('delete', $medicalFacility);

        if ($medicalFacility->medicalCases()->exists()) {
            return response()->json(['message' => 'Cannot delete a medical facility that has medical cases.'], 409);
        }

        if ($medicalFacility->users()->exists()) {
            return response()->json(['message' => 'Cannot delete a medical facility that has users.'], 409);
        }

        $medicalFacility->delete();

        return response()->noContent();
    }
}
