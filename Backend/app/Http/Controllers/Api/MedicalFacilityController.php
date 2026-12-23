<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\MedicalFacility;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class MedicalFacilityController extends Controller
{
    public function index(): JsonResponse
    {
        return response()->json(MedicalFacility::all());
    }

    public function store(Request $request): JsonResponse
    {
        $data = $request->validate([
            'name'                => ['required', 'string', 'max:200'],
            'type'                => ['required', 'string', 'max:30'],
            'specialty'           => ['nullable', 'string', 'max:150'],
            'license_number'      => ['nullable', 'string', 'max:100', 'unique:medical_facilities,license_number'],
            'city'                => ['required', 'string', 'max:100'],
            'address'             => ['required', 'string', 'max:255'],
            'phone'               => ['required', 'string', 'max:30'],
            'is_trusted'          => ['sometimes', 'boolean'],
            'verification_status' => ['sometimes', 'string', 'max:20'],
        ]);

        return response()->json(MedicalFacility::create($data), 201);
    }

    public function show(MedicalFacility $medicalFacility): JsonResponse
    {
        return response()->json($medicalFacility);
    }

    public function update(Request $request, MedicalFacility $medicalFacility): JsonResponse
    {
        $data = $request->validate([
            'name'                => ['sometimes', 'string', 'max:200'],
            'type'                => ['sometimes', 'string', 'max:30'],
            'specialty'           => ['nullable', 'string', 'max:150'],
            'license_number'      => ['nullable', 'string', 'max:100', 'unique:medical_facilities,license_number,' . $medicalFacility->id],
            'city'                => ['sometimes', 'string', 'max:100'],
            'address'             => ['sometimes', 'string', 'max:255'],
            'phone'               => ['sometimes', 'string', 'max:30'],
            'is_trusted'          => ['sometimes', 'boolean'],
            'verification_status' => ['sometimes', 'string', 'max:20'],
        ]);

        $medicalFacility->update($data);

        return response()->json($medicalFacility);
    }

    public function destroy(MedicalFacility $medicalFacility): JsonResponse
    {
        if ($medicalFacility->medicalCases()->exists()) {
            return response()->json(['message' => 'Cannot delete a medical facility that has medical cases.'], 409);
        }
       
            if ($medicalFacility->users()->exists()) {
              return response()->json(['message' => 'Cannot delete a medical facility that has users.'], 409);
            }

        $medicalFacility->delete();

        return response()->json(null, 204);
    }
}