<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
class FieldVerification extends Model
{
    public $timestamps = false;
    protected $fillable = [
        'medical_case_id',
        'verification_type',
        'medical_approved',
        'financial_approved',
        'notes',
        'verified_at'
    ];


    protected $casts = [
        'medical_approved'=>'boolean',
        'financial_approved'=>'boolean',
        'verified_at' => 'datetime',
    ];

    public function medicalCase(): BelongsTo
    {
        return $this->belongsTo(MedicalCase::class);
    }


}

