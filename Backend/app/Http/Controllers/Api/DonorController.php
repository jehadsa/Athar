<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Donor;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response;

class DonorController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'per_page' => ['nullable', 'integer', 'min:1', 'max:100'],
        ]);

        if (isset($validated['per_page'])) {
            return response()->json(Donor::query()->latest('id')->paginate($validated['per_page']));
        }

        return response()->json(Donor::all());
    }

    public function store(Request $request): JsonResponse
    {
        $data = $request->validate([
            'user_id'              => ['required', 'integer', 'exists:users,id', 'unique:donors,user_id'],
            'case_category_id'     => ['nullable', 'integer', 'exists:case_categories,id'],
            'default_budget'       => ['sometimes', 'numeric', 'min:0', 'max:9999999999999.99'],
            'is_anonymous_default' => ['sometimes', 'boolean'],
            'saved_cases'          => ['nullable', 'array'],
            'saved_cases.*'        => ['integer', 'exists:medical_cases,id'],
        ]);

        return response()->json(Donor::create($data), 201);
    }

    public function show(Donor $donor): JsonResponse
    {
        return response()->json($donor);
    }

    public function update(Request $request, Donor $donor): JsonResponse
    {
        $data = $request->validate([
            'case_category_id'     => ['nullable', 'integer', 'exists:case_categories,id'],
            'default_budget'       => ['sometimes', 'numeric', 'min:0', 'max:9999999999999.99'],
            'is_anonymous_default' => ['sometimes', 'boolean'],
            'saved_cases'          => ['nullable', 'array'],
            'saved_cases.*'        => ['integer', 'exists:medical_cases,id'],
        ]);

        $donor->update($data);

        return response()->json($donor->fresh());
    }

    public function destroy(Donor $donor): JsonResponse|Response
    {
        if ($donor->donations()->exists()) {
            return response()->json(['message' => 'Cannot delete a donor that has donations.'], 409);
        }

        $donor->delete();

        return response()->noContent();
    }
}
