<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\AuditLog;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;

class AuditLogController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        Gate::authorize('viewAny', AuditLog::class);

        $validated = $request->validate([
            'user_id'     => ['nullable', 'integer'],
            'entity_type' => ['nullable', 'string', 'max:100'],
            'entity_id'   => ['nullable', 'integer'],
            'action'      => ['nullable', 'string', 'max:100'],
            'per_page'    => ['nullable', 'integer', 'min:1', 'max:100'],
        ]);

        $query = AuditLog::query()
            ->with('user:id,name,email')
            ->latest('created_at');

        foreach (['user_id', 'entity_type', 'entity_id', 'action'] as $filter) {
            if (array_key_exists($filter, $validated) && $validated[$filter] !== null) {
                $query->where($filter, $validated[$filter]);
            }
        }

        return response()->json(
            $query->paginate($validated['per_page'] ?? 20)
        );
    }

    public function show(AuditLog $auditLog): JsonResponse
    {
        Gate::authorize('view', $auditLog);

        $auditLog->load('user:id,name,email');

        return response()->json($auditLog);
    }
}
