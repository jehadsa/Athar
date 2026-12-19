<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class CaseCategory extends Model
{
    public $timestamps = false;
    protected $fillable = [
        'name',
        'description'
    ];
    public function medicalCases():HasMany
    {
        return $this->hasMany(MedicalCase::class);
    }

<<<<<<< HEAD
    public function donors():HasMany
    {
        return $this->hasMany(Donor::class);
    }
=======

>>>>>>> origin/enas
}

