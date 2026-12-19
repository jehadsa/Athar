<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class MedicalFacilityUser extends Model
{
    //
    protected $table = 'medical_facility_user';

    public $timestamps = false;

    protected $fillable = [
        'medical_facility_id',
        'user_id',
        'position',
    ];
}
