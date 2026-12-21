<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Charity;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;

class CharityUserController extends Controller
{
    public function index(Charity $charity): JsonResponse
    {
        return response()->json($this->staffOf($charity)->get());
    }

    public function store(Request $request, Charity $charity): JsonResponse
    {
        $data = $request->validate([
            'user_id'  => [
                'required', 'integer', 'exists:users,id',
                Rule::unique('charity_user', 'user_id')->where('charity_id', $charity->id),
            ],
            'position' => ['required', 'string', 'max:100'],
        ]);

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

    public function update(Request $request, Charity $charity, User $user): JsonResponse
    {
        $data = $request->validate([
            'position' => ['required', 'string', 'max:100'],
        ]);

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

    public function destroy(Charity $charity, User $user): JsonResponse|Response
    {
        $deleted = DB::table('charity_user')
            ->where('charity_id', $charity->id)
            ->where('user_id', $user->id)
            ->delete();

        if (! $deleted) {
            return response()->json(['message' => 'This user is not linked to the charity.'], 404);
        }

        return response()->noContent();
    }

    private function staffOf(Charity $charity)
    {
        return DB::table('charity_user')
            ->join('users', 'users.id', '=', 'charity_user.user_id')
            ->where('charity_user.charity_id', $charity->id)
            ->select('users.id', 'users.name', 'users.email', 'charity_user.position');
    }
}
