<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreCaseCategoryRequest;
use App\Models\CaseCategory;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Illuminate\Validation\Rule;

class CaseCategoryController extends Controller
{
    public function index(): JsonResponse
    {
        return response()->json(CaseCategory::all());
    }

    public function store(StoreCaseCategoryRequest $request): JsonResponse
    {
        $category = CaseCategory::create($request->validated());

        return response()->json($category, 201);
    }

    public function show(CaseCategory $caseCategory): JsonResponse
    {
        return response()->json($caseCategory);
    }

    public function update(Request $request, CaseCategory $caseCategory): JsonResponse
    {
        $data = $request->validate([
            'name'        => [
                'sometimes',
                'string',
                'max:100',
                Rule::unique('case_categories', 'name')->ignore($caseCategory->id),
            ],
            'description' => ['nullable', 'string'],
        ]);

        $caseCategory->update($data);

        return response()->json($caseCategory->fresh());
    }

    public function destroy(CaseCategory $caseCategory): JsonResponse|Response
    {
        if (method_exists($caseCategory, 'medicalCases') && $caseCategory->medicalCases()->exists()) {
            return response()->json([
                'message' => 'Cannot delete a category that has medical cases.',
            ], 409);
        }

        $caseCategory->delete();

        return response()->noContent();
    }
}
