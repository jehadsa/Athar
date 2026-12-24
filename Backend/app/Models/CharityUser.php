<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Relations\Pivot;

class CharityUser extends Pivot
{
    protected $table = 'charity_user';


    public $timestamps = false;

    protected $fillable = [
        'charity_id',
        'user_id',
        'position',
    ];

}
