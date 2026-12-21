<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Relations\Pivot;

class MedicalFacilityUser extends Pivot
{
    protected $table = 'medical_facility_user';

    public $timestamps = false;

    protected $fillable = [
        'medical_facility_id',
        'user_id',
        'position',
    ];
}
