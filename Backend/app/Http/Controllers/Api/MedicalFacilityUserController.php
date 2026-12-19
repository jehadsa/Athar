<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\MedicalFacility;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;

class MedicalFacilityUserController extends Controller
{
    public function index(MedicalFacility $medicalFacility): JsonResponse
    {
        return response()->json($this->staffOf($medicalFacility)->get());
    }

    public function store(Request $request, MedicalFacility $medicalFacility): JsonResponse
    {
        $data = $request->validate([
            'user_id'  => [
                'required', 'integer', 'exists:users,id',
                Rule::unique('medical_facility_user', 'user_id')->where('medical_facility_id', $medicalFacility->id),
            ],
            'position' => ['required', 'string', 'max:100'],
        ]);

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

    public function update(Request $request, MedicalFacility $medicalFacility, User $user): JsonResponse
    {
        $data = $request->validate([
            'position' => ['required', 'string', 'max:100'],
        ]);

        $updated = DB::table('medical_facility_user')
            ->where('medical_facility_id', $medicalFacility->id)
            ->where('user_id', $user->id)
            ->update(['position' => $data['position']]);

        if (! $updated) {
            return response()->json(['message' => 'This user is not linked to the facility, or the position is unchanged.'], 404);
        }

        return response()->json($this->staffOf($medicalFacility)->where('users.id', $user->id)->first());
    }

    public function destroy(MedicalFacility $medicalFacility, User $user): JsonResponse
    {
        $deleted = DB::table('medical_facility_user')
            ->where('medical_facility_id', $medicalFacility->id)
            ->where('user_id', $user->id)
            ->delete();

        if (! $deleted) {
            return response()->json(['message' => 'This user is not linked to the facility.'], 404);
        }

        return response()->json(null, 204);
    }

    private function staffOf(MedicalFacility $medicalFacility)
    {
        return DB::table('medical_facility_user')
            ->join('users', 'users.id', '=', 'medical_facility_user.user_id')
            ->where('medical_facility_user.medical_facility_id', $medicalFacility->id)
            ->select('users.id', 'users.name', 'users.email', 'medical_facility_user.position');
    }
}