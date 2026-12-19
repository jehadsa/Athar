<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
class FieldVerification extends Model
{
    public $timestamps = false;
    protected $fillable = [
        'medical_case_id',
        'charity_id',
        'medical_facility_id',
        'verification_type',
        'medical_approved',
        'financial_approved',
        'notes'
    ];


    protected $casts = [
        'verified_at' => 'datetime',
    ];

    public function medicalCase(): BelongsTo
    {
        return $this->belongsTo(MedicalCase::class);
    }
    public function charity(): BelongsTo
    {
        return $this->belongsTo(Charity::class);
    }
    public function medicalFacility(): BelongsTo
    {
        return $this->belongsTo(MedicalFacility::class);
    }

}

