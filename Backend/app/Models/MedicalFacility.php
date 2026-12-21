<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;

class MedicalFacility extends Model
{

    protected $fillable = [
        'name',
        'type',
        'specialty',
        'license_number',
        'city',
        'address',
        'phone',
        'is_trusted',
        'verification_status',
    ];


    protected function casts(): array
    {
        return [
            'is_trusted' => 'boolean',
        ];
    }
    public function medicalCases():HasMany
    {
        return $this->hasMany(MedicalCase::class);
    }


    public function users():BelongsToMany
    {
        return $this->belongsToMany(User::class, 'medical_facility_user', 'medical_facility_id', 'user_id')
            ->using(MedicalFacilityUser::class)
            ->withPivot('position');
    }
}
