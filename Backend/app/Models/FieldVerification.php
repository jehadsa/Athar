<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
class FieldVerification extends Model
{
<<<<<<< HEAD
    public $timestamps = false;
    protected $fillable = [
        'medical_case_id',
        'verification_type',
        'medical_approved',
        'financial_approved',
        'notes',
        'verified_at'
=======
    //
    protected $fillable = [
        'medical_case_id',
        'charity_id',
        'social_score',
        'financial_status_score',
        'decision',
        'notes',
        'verified_at',
>>>>>>> origin/main
    ];


    protected $casts = [
<<<<<<< HEAD
        'medical_approved'=>'boolean',
        'financial_approved'=>'boolean',
        'verified_at' => 'datetime',
    ];

    public function medicalCase(): BelongsTo
    {
        return $this->belongsTo(MedicalCase::class);
    }


=======
        'verified_at' => 'datetime',
    ];

>>>>>>> origin/main
}

