<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\Api\StoreCharityUserRequest;
use App\Http\Requests\Api\UpdateCharityUserRequest;
use App\Models\Charity;
use App\Models\User;
use Illuminate\Database\Query\Builder;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Gate;

class CharityUserController extends Controller
{
    public function index(Charity $charity): JsonResponse
    {
        Gate::authorize('viewStaff', $charity);

        return response()->json($this->staffOf($charity)->get());
    }

    public function store(StoreCharityUserRequest $request, Charity $charity): JsonResponse
    {
        Gate::authorize('addStaff', $charity);

        $data = $request->validated();

        $alreadyLinked = DB::table('charity_user')
            ->where('charity_id', $charity->id)
            ->where('user_id', $data['user_id'])
            ->exists();

        if ($alreadyLinked) {
            return response()->json(['message' => 'This user is already linked to the charity.'], 422);
        }

        DB::table('charity_user')->insert([
            'charity_id' => $charity->id,
            'user_id'    => $data['user_id'],
            'position'   => $data['position'],
        ]);

        return response()->json(
            $this->staffOf($charity)->where('users.id', $data['user_id'])->first(),
            201
        );
    }

    public function update(UpdateCharityUserRequest $request, Charity $charity, User $user): JsonResponse
    {
        Gate::authorize('updateStaff', $charity);

        $data = $request->validated();

        $exists = DB::table('charity_user')
            ->where('charity_id', $charity->id)
            ->where('user_id', $user->id)
            ->exists();

        if (! $exists) {
            return response()->json(['message' => 'This user is not linked to the charity.'], 404);
        }

        DB::table('charity_user')
            ->where('charity_id', $charity->id)
            ->where('user_id', $user->id)
            ->update(['position' => $data['position']]);

        return response()->json($this->staffOf($charity)->where('users.id', $user->id)->first());
    }

    public function destroy(Request $request, Charity $charity, User $user): JsonResponse|Response
    {
        Gate::authorize('removeStaff', $charity);

        $actor = $request->user();
        if ($actor && $actor->id === $user->id && ($actor->role ?? null) !== 'admin') {
            return response()->json(['message' => 'You cannot remove yourself from the charity.'], 422);
        }

        $deleted = DB::table('charity_user')
            ->where('charity_id', $charity->id)
            ->where('user_id', $user->id)
            ->delete();

        if (! $deleted) {
            return response()->json(['message' => 'This user is not linked to the charity.'], 404);
        }

        return response()->noContent();
    }

    private function staffOf(Charity $charity): Builder
    {
        return DB::table('charity_user')
            ->join('users', 'users.id', '=', 'charity_user.user_id')
            ->where('charity_user.charity_id', $charity->id)
            ->select('users.id', 'users.name', 'users.email', 'charity_user.position');
    }
}
