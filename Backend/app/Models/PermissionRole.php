<?php

namespace App\Models;
use Illuminate\Database\Eloquent\Relations\Pivot;

//use Illuminate\Database\Eloquent\Model;

class PermissionRole extends Pivot
{
    protected $table = 'permission_role';
    public $incrementing = false;
    public $timestamps = false;

    protected $fillable = [
        'role_id',
        'permission_id',
    ];
}
