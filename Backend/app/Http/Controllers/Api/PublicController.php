<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Charity;
use App\Models\Donation;
use App\Models\MedicalCase;
use App\Models\MedicalFacility;
use Illuminate\Http\JsonResponse;

/** بيانات الزوار: لا تُرجع أي معلومة عن المريض */
class PublicController extends Controller
{
    private const CASE_FIELDS = [
        'id', 'case_number', 'title', 'description', 'treatment_type', 'case_category_id', 'medical_facility_id',
        'required_amount', 'collected_amount', 'funding_status', 'deadline', 'published_at',
    ];

    private function published()
    {
        return MedicalCase::query()
            ->select(self::CASE_FIELDS)
            ->with(['caseCategory', 'medicalFacility:id,name,city'])
            ->whereNotNull('published_at')
            ->whereIn('funding_status', ['open', 'in_progress', 'funded']);
    }

    public function cases(): JsonResponse
    {
        return response()->json($this->published()->latest('published_at')->paginate(15));
    }

    public function showCase(int $id): JsonResponse
    {
        return response()->json($this->published()->findOrFail($id));
    }

    public function stats(): JsonResponse
    {
        return response()->json([
            'published_cases' => MedicalCase::whereNotNull('published_at')->count(),
            'funded_cases'    => MedicalCase::where('funding_status', 'funded')->count(),
            'total_donated'   => (float) Donation::where('status', 'completed')->sum('amount'),
            'currency'        => config('services.payments.currency'),
        ]);
    }

    public function facilities(): JsonResponse
    {
        return response()->json(MedicalFacility::where('verification_status', '!=', 'rejected')
            ->orderBy('name')->get(['id', 'name', 'type', 'specialty', 'city']));
    }

    public function charities(): JsonResponse
    {
        return response()->json(Charity::where('verification_status', '!=', 'rejected')
            ->orderBy('name')->get(['id', 'name', 'address']));
    }
}
