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
    /**
     * Display a listing of the resource.
     */
    public function index(): JsonResponse
    {
        return response()->json(CaseCategory::all());
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(StoreCaseCategoryRequest $request): JsonResponse
    {
        $category = CaseCategory::create($request->validated());

        return response()->json($category, 201);
    }

    /**
     * Display the specified resource.
     */
    public function show(CaseCategory $caseCategory): JsonResponse
    {
        return response()->json($caseCategory);
    }

    /**
     * Update the specified resource in storage.
     */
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

        return response()->json($caseCategory);
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(CaseCategory $caseCategory): Response
    {
        $caseCategory->delete();

        return response()->noContent();
    }
}
