<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Charity;
use App\Models\JoinRequest;
use App\Models\MedicalFacility;
use App\Models\Role;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class JoinRequestController extends Controller
{
    public function store(Request $request): JsonResponse
    {
        $request->merge(['email' => strtolower(trim((string) $request->input('email')))]);

        $data = $request->validate([
            'type'           => ['required', 'in:charity,medical_facility'],
            'name'           => ['required', 'string', 'max:150'],
            'license_number' => ['required', 'string', 'max:100'],
            'city'           => ['required', 'string', 'max:100'],
            'address'        => ['required', 'string', 'max:255'],
            'phone'          => ['required', 'string', 'max:30'],
            'email'          => ['required', 'email', 'max:255', 'unique:users,email'],
            'password'       => ['required', 'string', 'min:8', 'confirmed'],
        ]);

        abort_if(JoinRequest::where('email', $data['email'])->where('status', 'pending')->exists(),
            422, 'A pending request already exists for this email.');

        $join = JoinRequest::create($data);

        return response()->json($join->only(['id', 'type', 'name', 'email']) + ['status' => 'pending'], 201);
    }

    public function index(): JsonResponse
    {
        return response()->json(JoinRequest::latest('id')->paginate(15));
    }

    public function approve(JoinRequest $joinRequest): JsonResponse
    {
        abort_if($joinRequest->status !== 'pending', 409, 'Request already processed.');
        abort_if(User::where('email', $joinRequest->email)->exists(), 422, 'Email is already registered.');

        $isCharity = $joinRequest->type === 'charity';
        [$model, $column] = $isCharity
            ? [Charity::class, 'registration_number']
            : [MedicalFacility::class, 'license_number'];
        abort_if($model::where($column, $joinRequest->license_number)->exists(), 422, 'License number already exists.');

        DB::transaction(function () use ($joinRequest, $isCharity) {
            $user = User::create([
                'role_id'  => Role::where('name', $joinRequest->type)->firstOrFail()->id,
                'name'     => $joinRequest->name,
                'email'    => $joinRequest->email,
                'phone'    => $joinRequest->phone,
                'password' => $joinRequest->password, // مشفّرة مسبقاً
                'status'   => 'active',
            ]);

            $common = ['name' => $joinRequest->name, 'phone' => $joinRequest->phone,
                'address' => $joinRequest->address, 'verification_status' => 'verified'];

            if ($isCharity) {
                $org = Charity::create($common + ['registration_number' => $joinRequest->license_number]);
                $user->charities()->attach($org->id, ['position' => 'manager']);
            } else {
                $org = MedicalFacility::create($common + ['type' => 'hospital', 'city' => $joinRequest->city,
                    'license_number' => $joinRequest->license_number]);
                $user->medicalFacilities()->attach($org->id, ['position' => 'manager']);
            }

            $joinRequest->update(['status' => 'approved']);
        });

        return response()->json($joinRequest->fresh());
    }

    public function reject(JoinRequest $joinRequest): JsonResponse
    {
        abort_if($joinRequest->status !== 'pending', 409, 'Request already processed.');
        $joinRequest->update(['status' => 'rejected']);

        return response()->json($joinRequest);
    }
}
