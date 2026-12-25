<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Donor;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\Gate;
use Illuminate\Validation\Rule;

class DonorController extends Controller
{
    private function isPrivilegedDonorUser(User $user): bool
    {
        return $user->hasRole('admin') || $user->charities()->exists();
    }

    public function index(Request $request): JsonResponse
    {
        Gate::authorize('viewAny', Donor::class);

        $validated = $request->validate([
            'per_page' => ['nullable', 'integer', 'min:1', 'max:100'],
        ]);

        $user = $request->user();
        $query = Donor::query()->latest('id');

        if (! $this->isPrivilegedDonorUser($user)) {
            $query->where('user_id', $user->id);
        }

        if (isset($validated['per_page'])) {
            return response()->json($query->paginate($validated['per_page']));
        }

        return response()->json($query->get());
    }

    public function store(Request $request): JsonResponse
    {
        Gate::authorize('create', Donor::class);

        $user = $request->user();
        $isPrivileged = $this->isPrivilegedDonorUser($user);

        $data = $request->validate([
            'user_id'              => [
                $isPrivileged ? 'required' : 'nullable',
                'integer',
                'exists:users,id',
                Rule::when($isPrivileged, [Rule::unique('donors', 'user_id')]),
            ],
            'case_category_id'     => ['nullable', 'integer', 'exists:case_categories,id'],
            'default_budget'       => ['sometimes', 'numeric', 'min:0', 'max:9999999999999.99'],
            'is_anonymous_default' => ['sometimes', 'boolean'],
            'saved_cases'          => ['nullable', 'array'],
            'saved_cases.*'        => ['integer', 'exists:medical_cases,id'],
        ]);

        if (! $isPrivileged) {
            if ($user->donor()->exists()) {
                return response()->json(['message' => 'Donor profile already exists for this account.'], 409);
            }

            $data['user_id'] = $user->id;
        }

        return response()->json(Donor::create($data), 201);
    }

    public function show(Donor $donor): JsonResponse
    {
        Gate::authorize('view', $donor);

        return response()->json($donor);
    }

    public function update(Request $request, Donor $donor): JsonResponse
    {
        Gate::authorize('update', $donor);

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
        Gate::authorize('delete', $donor);

        if ($donor->donations()->exists()) {
            return response()->json(['message' => 'Cannot delete a donor that has donations.'], 409);
        }

        $donor->delete();

        return response()->noContent();
    }
}
