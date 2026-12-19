<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Http\Requests\StoreCaseCategoryRequest;
use App\Models\CaseCategory;
use Illuminate\Http\JsonResponse;

class CaseCategoryController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index():JsonResponse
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

    public function show(CaseCategory $caseCategory): JsonResponse
    {
        return response()->json($caseCategory);
    }

    public function update(Request $request, CaseCategory $caseCategory): JsonResponse
    {
        $data = $request->validate([
            'name'        => ['sometimes', 'string', 'max:100', 'unique:case_categories,name,' . $caseCategory->id],
            'description' => ['nullable', 'string'],
        ]);

        $caseCategory->update($data);

        return response()->json($caseCategory);
    }

    public function destroy(CaseCategory $caseCategory): JsonResponse
    {
        $caseCategory->delete();

        return response()->json(null, 204);
    }
}
