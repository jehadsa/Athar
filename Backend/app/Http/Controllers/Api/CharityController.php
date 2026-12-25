<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\Api\StoreCharityRequest;
use App\Http\Requests\Api\UpdateCharityRequest;
use App\Models\Charity;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Gate;

class CharityController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        Gate::authorize('viewAny', Charity::class);

        $user = $request->user();
        $query = Charity::query();

        if (! $this->isAdmin($user)) {
            $charityIds = DB::table('charity_user')
                ->where('user_id', $user?->id)
                ->pluck('charity_id');

            $query->whereIn('id', $charityIds);
        }

        return response()->json($query->get());
    }

    public function store(StoreCharityRequest $request): JsonResponse
    {
        Gate::authorize('create', Charity::class);

        return response()->json(Charity::create($request->validatedPayload()), 201);
    }

    public function show(Charity $charity): JsonResponse
    {
        Gate::authorize('view', $charity);

        return response()->json($charity);
    }

    public function update(UpdateCharityRequest $request, Charity $charity): JsonResponse
    {
        Gate::authorize('update', $charity);

        $charity->update($request->validatedPayload($charity));

        return response()->json($charity->fresh());
    }

    public function destroy(Charity $charity): JsonResponse|Response
    {
        Gate::authorize('delete', $charity);

        if ($charity->medicalCases()->exists()) {
            return response()->json(['message' => 'Cannot delete a charity that has medical cases.'], 409);
        }

        $charity->delete();

        return response()->noContent();
    }

    private function isAdmin(?object $user): bool
    {
        return ($user?->role ?? null) === 'admin';
    }
}
