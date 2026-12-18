<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\AuditLog;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class AuditLogController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $query = AuditLog::query()->latest('id');

        foreach (['user_id', 'entity_type', 'entity_id', 'action'] as $filter) {
            if ($request->filled($filter)) {
                $query->where($filter, $request->input($filter));
            }
        }

        return response()->json($query->paginate(20));
    }

    public function show(AuditLog $auditLog): JsonResponse
    {
        return response()->json($auditLog);
    }
}