<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
<<<<<<< HEAD
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
=======
>>>>>>> origin/main

class Permission extends Model
{
    protected $fillable = [
        'name',
        'description',
    ];
<<<<<<< HEAD
    public function roles():BelongsToMany
    {
        return $this->belongsToMany(Role::class, 'permission_role', 'permission_id', 'role_id');
        
    }
=======
>>>>>>> origin/main
}
