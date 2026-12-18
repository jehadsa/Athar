<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\FieldVerification;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class FieldVerificationController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $query = FieldVerification::query()->latest('id');
        if ($request->filled('medical_case_id')) {
            $query->where('medical_case_id', $request->integer('medical_case_id'));
        }

        return response()->json($query->paginate(15));
    }

    public function store(Request $request): JsonResponse
    {
        $data = $request->validate([
            'medical_case_id'     => ['required', 'integer', 'exists:medical_cases,id'],
            'charity_id'          => ['required_without:medical_facility_id', 'prohibits:medical_facility_id', 'nullable', 'integer', 'exists:charities,id'],
            'medical_facility_id' => ['required_without:charity_id', 'prohibits:charity_id', 'nullable', 'integer', 'exists:medical_facilities,id'],
            'verification_type'   => ['required', 'string', 'max:20'],
            'medical_approved'    => ['sometimes', 'boolean'],
            'financial_approved'  => ['sometimes', 'boolean'],
            'notes'               => ['nullable', 'string'],
        ]);

        $data['verified_at'] = now();

        return response()->json(FieldVerification::create($data), 201);
    }

    public function show(FieldVerification $fieldVerification): JsonResponse
    {
        return response()->json($fieldVerification);
    }

    public function update(Request $request, FieldVerification $fieldVerification): JsonResponse
    {
        $data = $request->validate([
            'verification_type'  => ['sometimes', 'string', 'max:20'],
            'medical_approved'   => ['sometimes', 'boolean'],
            'financial_approved' => ['sometimes', 'boolean'],
            'notes'              => ['nullable', 'string'],
        ]);

        $fieldVerification->update($data);

        return response()->json($fieldVerification);
    }

    public function destroy(FieldVerification $fieldVerification): JsonResponse
    {
        $fieldVerification->delete();

        return response()->json(null, 204);
    }
}