<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Expert;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ExpertController extends Controller
{
    public function index(): JsonResponse
    {
        return response()->json(Expert::all());
    }

    public function store(Request $request): JsonResponse
    {
        $data = $request->validate([
            'user_id'              => ['required', 'integer', 'exists:users,id', 'unique:experts,user_id'],
            'expert_type'          => ['required', 'string', 'max:100'],   
            'specialty'            => ['nullable', 'string', 'max:30'],
            'licence_number'       => ['nullable', 'string', 'max:255'],
            'years_of_experience'  => ['nullable', 'integer', 'min:0'],
            'verification_status'  => ['sometimes', 'string', 'max:20'],
            'can_publish_directly' => ['sometimes', 'boolean'],
        ]);

        return response()->json(Expert::create($data), 201);
    }

    public function show(Expert $expert): JsonResponse
    {
        return response()->json($expert);
    }

    public function update(Request $request, Expert $expert): JsonResponse
    {
        $data = $request->validate([
           'expert_type'           => ['sometimes', 'string', 'max:100'],  
            'specialty'            => ['nullable', 'string', 'max:30'],
            'licence_number'       => ['nullable', 'string', 'max:255'],
            'years_of_experience'  => ['nullable', 'integer', 'min:0'],
            'verification_status'  => ['sometimes', 'string', 'max:20'],
            'can_publish_directly' => ['sometimes', 'boolean'],
        ]);

        $expert->update($data);

        return response()->json($expert);
    }

    public function destroy(Expert $expert): JsonResponse
    {
        $expert->delete();

        return response()->json(null, 204);
    }
}