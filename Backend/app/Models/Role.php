<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
<<<<<<< HEAD
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;
=======
>>>>>>> origin/main

class Role extends Model
{
    protected $fillable = [
        'name',
        'description',
    ];
<<<<<<< HEAD
    public function permissions():BelongsToMany
    {
        return $this->belongsToMany(Permission::class, 'permission_role', 'role_id', 'permission_id');
    }
    public function users():HasMany
    {
        return $this->hasMany(User::class);
    }
=======
    
>>>>>>> origin/main
}
