<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\CaseCategory;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\Gate;
use Illuminate\Validation\Rule;

class CaseCategoryController extends Controller
{
    public function index(): JsonResponse
    {
        Gate::authorize('viewAny', CaseCategory::class);

        return response()->json(CaseCategory::all());
    }

    public function store(Request $request): JsonResponse
    {
        Gate::authorize('create', CaseCategory::class);

        $data = $request->validate([
            'name'        => ['required', 'string', 'max:100', 'unique:case_categories,name'],
            'description' => ['nullable', 'string'],
        ]);

        $category = CaseCategory::create($data);

        return response()->json($category, 201);
    }

    public function show(CaseCategory $caseCategory): JsonResponse
    {
        Gate::authorize('view', $caseCategory);

        return response()->json($caseCategory);
    }

    public function update(Request $request, CaseCategory $caseCategory): JsonResponse
    {
        Gate::authorize('update', $caseCategory);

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
        Gate::authorize('delete', $caseCategory);

        if ($caseCategory->medicalCases()->exists() || $caseCategory->donors()->exists()) {
            return response()->json([
                'message' => 'Cannot delete a category that is referenced by medical cases or donors.',
            ], 409);
        }

        $caseCategory->delete();

        return response()->noContent();
    }
}
