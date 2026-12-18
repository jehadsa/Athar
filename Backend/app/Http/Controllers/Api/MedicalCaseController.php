<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\MedicalCase;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class MedicalCaseController extends Controller
{
    public function index(): JsonResponse
    {
        return response()->json(
            MedicalCase::with('caseCategory')->latest()->paginate(15)
        );
    }

    public function store(Request $request): JsonResponse
    {
        $data = $request->validate([
            'title'               => ['required', 'string', 'max:255'],
            'description'         => ['nullable', 'string'],
            'diagnosis'           => ['nullable', 'string', 'max:255'],
            'treatment_type'      => ['nullable', 'string', 'max:30'],
            'case_category_id'    => ['required', 'integer', 'exists:case_categories,id'],
            'patient_id'          => ['required', 'integer', 'exists:patients,id'],
            'source_type'         => ['required', 'in:patient,charity,medical_facility'],
            'charity_id'          => ['required_if:source_type,charity', 'nullable', 'integer', 'exists:charities,id'],
            'medical_facility_id' => ['required_if:source_type,medical_facility', 'nullable', 'integer', 'exists:medical_facilities,id'],
            'required_amount'     => ['required', 'numeric', 'min:1', 'max:99999999.99'],
            'deadline'            => ['nullable', 'date', 'after:today'],
        ]);

        $data['case_number'] = 'CASE-' . strtoupper(Str::random(10));

        $case = MedicalCase::create($data);

        return response()->json($case, 201);
    }

    public function show(MedicalCase $medicalCase): JsonResponse
    {
        return response()->json($medicalCase->load('caseCategory'));
    }

    public function update(Request $request, MedicalCase $medicalCase): JsonResponse
    {
        $data = $request->validate([
            'title'            => ['sometimes', 'string', 'max:255'],
            'description'      => ['nullable', 'string'],
            'diagnosis'        => ['nullable', 'string', 'max:255'],
            'treatment_type'   => ['nullable', 'string', 'max:30'],
            'case_category_id' => ['sometimes', 'integer', 'exists:case_categories,id'],
            'required_amount'  => ['sometimes', 'numeric', 'min:1', 'max:99999999.99'],
            'deadline'         => ['nullable', 'date', 'after:today'],
        ]);

        $medicalCase->update($data);

        return response()->json($medicalCase);
    }

    public function destroy(MedicalCase $medicalCase): JsonResponse
    {
        if ($medicalCase->donations()->exists()) {
            return response()->json(['message' => 'Cannot delete a case that has donations.'], 409);
        }

        $medicalCase->delete();

        return response()->json(null, 204);
    }
}