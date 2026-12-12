<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Charity extends Model
{
    protected $fillable = [
        'name',
        'registration_number',
        'phone',
        'email',
        'address',
        'license_file',
        'verification_status'
    ];
    protected function casts(): array
    {
        return [
            'verified_at' => 'datetime',
        ];
    }
    public function users(): BelongsToMany
    {
        return $this->belongsToMany(User::class, 'charity_user', 'charity_id', 'user_id')
            ->using(CharityUser::class)
            ->withPivot(['id', 'position']);
    }
    public function medicalCases()
    {
        return $this->hasMany(MedicalCase::class);
    }
    public function fieldVerifications():HasMany
    {
        return $this->hasMany(FieldVerification::class);
    }

}
