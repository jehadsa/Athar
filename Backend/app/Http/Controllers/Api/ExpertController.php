<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\Api\StoreExpertRequest;
use App\Http\Requests\Api\UpdateExpertRequest;
use App\Models\Expert;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\Gate;

class ExpertController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        Gate::authorize('viewAny', Expert::class);

        $validated = $request->validate([
            'per_page' => ['nullable', 'integer', 'min:1', 'max:100'],
        ]);

        if (isset($validated['per_page'])) {
            return response()->json(Expert::query()->latest('id')->paginate($validated['per_page']));
        }

        return response()->json(Expert::all());
    }

    public function store(StoreExpertRequest $request): JsonResponse
    {
        return response()->json(Expert::create($request->validated()), 201);
    }

    public function show(Expert $expert): JsonResponse
    {
        Gate::authorize('view', $expert);

        return response()->json($expert);
    }

    public function update(UpdateExpertRequest $request, Expert $expert): JsonResponse
    {
        $expert->update($request->validated());

        return response()->json($expert->fresh());
    }

    public function destroy(Expert $expert): JsonResponse|Response
    {
        Gate::authorize('delete', $expert);

        if (method_exists($expert, 'fieldVerifications') && $expert->fieldVerifications()->exists()) {
            return response()->json([
                'message' => 'Cannot delete an expert that has field verifications.',
            ], 409);
        }

        $expert->delete();

        return response()->noContent();
    }
}
