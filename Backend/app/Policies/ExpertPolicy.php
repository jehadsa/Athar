<?php

namespace App\Policies;

use App\Models\Expert;
use App\Models\User;

class ExpertPolicy
{
    public function before(User $user, string $ability): ?bool
    {
        if (($user->role ?? null) === 'admin') {
            return true;
        }

        return null;
    }

    public function viewAny(User $user): bool
    {
        return false; // قائمة الخبراء للأدمن فقط
    }

    public function view(User $user, Expert $expert): bool
    {
        return (int) $expert->user_id === (int) $user->id;
    }

    public function create(User $user): bool
    {
        return false; // إنشاء ملف خبير للأدمن فقط (أو عبر مسار تسجيل منفصل)
    }

    public function update(User $user, Expert $expert): bool
    {
        return (int) $expert->user_id === (int) $user->id;
    }

    public function delete(User $user, Expert $expert): bool
    {
        return false;
    }
}
