<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Notification;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;

class NotificationController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'user_id'  => ['nullable', 'integer'],
            'is_read'  => ['nullable', 'boolean'],
            'per_page' => ['nullable', 'integer', 'min:1', 'max:100'],
        ]);

        $user  = $request->user();
        $query = Notification::query()->latest('id');

        if ($user->hasRole('admin') && array_key_exists('user_id', $validated) && $validated['user_id'] !== null) {
            $query->where('user_id', $validated['user_id']);
        } else {
            $query->where('user_id', $user->id);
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
        Gate::authorize('view', $notification);

        return response()->json($notification);
    }

    public function markAsRead(Notification $notification): JsonResponse
    {
        Gate::authorize('markAsRead', $notification);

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
        $userId = $request->user()->id;

        $count = Notification::where('user_id', $userId)
            ->where('is_read', false)
            ->update([
                'is_read' => true,
                'read_at' => now(),
            ]);

        return response()->json(['marked_as_read' => $count]);
    }
}
