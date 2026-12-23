<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Notification;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class NotificationController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'user_id'  => ['nullable', 'integer'],
            'is_read'  => ['nullable', 'boolean'],
            'per_page' => ['nullable', 'integer', 'min:1', 'max:100'],
        ]);

        $query = Notification::query()->latest('id');

        if (array_key_exists('user_id', $validated) && $validated['user_id'] !== null) {
            $query->where('user_id', $validated['user_id']);
        }

        if (array_key_exists('is_read', $validated) && $validated['is_read'] !== null) {
            $query->where('is_read', (bool) $validated['is_read']);
        }

        return response()->json(
            $query->paginate($validated['per_page'] ?? 15)
        );
    }

    public function show(Notification $notification): JsonResponse
    {
        return response()->json($notification);
    }

    public function markAsRead(Notification $notification): JsonResponse
    {
        if (! $notification->is_read) {
            $notification->update([
                'is_read' => true,
                'read_at' => now(),
            ]);
        }

        return response()->json($notification->fresh());
    }

    public function markAllAsRead(Request $request): JsonResponse
    {
        $data = $request->validate([
            'user_id' => ['required', 'integer', 'exists:users,id'],
        ]);

        $count = Notification::where('user_id', $data['user_id'])
            ->where('is_read', false)
            ->update([
                'is_read' => true,
                'read_at' => now(),
            ]);

        return response()->json(['marked_as_read' => $count]);
    }
}
