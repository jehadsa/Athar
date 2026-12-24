<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\Api\StoreMedicalFacilityUserRequest;
use App\Http\Requests\Api\UpdateMedicalFacilityUserRequest;
use App\Models\MedicalFacility;
use App\Models\User;
use Illuminate\Database\Query\Builder;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Gate;

class MedicalFacilityUserController extends Controller
{
    public function index(MedicalFacility $medicalFacility): JsonResponse
    {
        Gate::authorize('viewStaff', $medicalFacility);

        return response()->json($this->staffOf($medicalFacility)->get());
    }

    public function store(StoreMedicalFacilityUserRequest $request, MedicalFacility $medicalFacility): JsonResponse
    {
        Gate::authorize('addStaff', $medicalFacility);

        $data = $request->validated();

        $alreadyLinked = DB::table('medical_facility_user')
            ->where('medical_facility_id', $medicalFacility->id)
            ->where('user_id', $data['user_id'])
            ->exists();

        if ($alreadyLinked) {
            return response()->json(['message' => 'This user is already linked to the facility.'], 422);
        }

        DB::table('medical_facility_user')->insert([
            'medical_facility_id' => $medicalFacility->id,
            'user_id'             => $data['user_id'],
            'position'            => $data['position'],
        ]);

        return response()->json(
            $this->staffOf($medicalFacility)->where('users.id', $data['user_id'])->first(),
            201
        );
    }

    public function update(
        UpdateMedicalFacilityUserRequest $request,
        MedicalFacility $medicalFacility,
        User $user
    ): JsonResponse {
        Gate::authorize('updateStaff', $medicalFacility);

        $data = $request->validated();

        $exists = DB::table('medical_facility_user')
            ->where('medical_facility_id', $medicalFacility->id)
            ->where('user_id', $user->id)
            ->exists();

        if (! $exists) {
            return response()->json(['message' => 'This user is not linked to the facility.'], 404);
        }

        DB::table('medical_facility_user')
            ->where('medical_facility_id', $medicalFacility->id)
            ->where('user_id', $user->id)
            ->update(['position' => $data['position']]);

        return response()->json($this->staffOf($medicalFacility)->where('users.id', $user->id)->first());
    }

    public function destroy(Request $request, MedicalFacility $medicalFacility, User $user): JsonResponse|Response
    {
        Gate::authorize('removeStaff', $medicalFacility);

        $actor = $request->user();
        if ($actor && $actor->id === $user->id && ($actor->role ?? null) !== 'admin') {
            return response()->json(['message' => 'You cannot remove yourself from the facility.'], 422);
        }

        $deleted = DB::table('medical_facility_user')
            ->where('medical_facility_id', $medicalFacility->id)
            ->where('user_id', $user->id)
            ->delete();

        if (! $deleted) {
            return response()->json(['message' => 'This user is not linked to the facility.'], 404);
        }

        return response()->noContent();
    }

    private function staffOf(MedicalFacility $medicalFacility): Builder
    {
        return DB::table('medical_facility_user')
            ->join('users', 'users.id', '=', 'medical_facility_user.user_id')
            ->where('medical_facility_user.medical_facility_id', $medicalFacility->id)
            ->select('users.id', 'users.name', 'users.email', 'medical_facility_user.position');
    }
}
