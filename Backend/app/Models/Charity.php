<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
<<<<<<< HEAD
use Illuminate\Database\Eloquent\Relations\BelongsToMany;

=======
>>>>>>> origin/main

class Charity extends Model
{
    protected $fillable = [
        'name',
        'registration_number',
        'phone',
        'email',
        'address',
        'license_file',
<<<<<<< HEAD
        'verification_status'
=======
        'verification_status',
        'verified_at',
>>>>>>> origin/main
    ];
    protected function casts(): array
    {
        return [
            'verified_at' => 'datetime',
        ];
    }
<<<<<<< HEAD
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


=======
>>>>>>> origin/main
}
