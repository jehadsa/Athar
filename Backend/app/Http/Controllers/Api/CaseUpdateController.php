<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\CaseUpdate;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response;

class CaseUpdateController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $query = CaseUpdate::query()->latest();

        if ($request->filled('medical_case_id')) {
            $query->where('medical_case_id', $request->integer('medical_case_id'));
        }

        return response()->json($query->paginate(15));
    }

    public function store(Request $request): JsonResponse
    {
        $data = $request->validate([
            'medical_case_id' => ['required', 'integer', 'exists:medical_cases,id'],
            'update_type'     => ['required', 'string', 'max:30'],
            'title'           => ['required', 'string', 'max:255'],
            'description'     => ['required', 'string'],
            'attachment_path' => ['nullable', 'string', 'max:500'],
        ]);

        return response()->json(CaseUpdate::create($data), 201);
    }

    public function show(CaseUpdate $caseUpdate): JsonResponse
    {
        return response()->json($caseUpdate);
    }

    public function update(Request $request, CaseUpdate $caseUpdate): JsonResponse
    {
        $data = $request->validate([
            'update_type'     => ['sometimes', 'string', 'max:30'],
            'title'           => ['sometimes', 'string', 'max:255'],
            'description'     => ['sometimes', 'string'],
            'attachment_path' => ['nullable', 'string', 'max:500'],
        ]);

        $caseUpdate->update($data);

        return response()->json($caseUpdate);
    }

    public function destroy(CaseUpdate $caseUpdate): Response
    {
        $caseUpdate->delete();

        return response()->noContent();
    }
}
