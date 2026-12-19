<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;

class MedicalCase extends Model
{
    protected $fillable = [
        'case_number',
        'title',
        'description',
        'diagnosis',
        'treatment_type',
        'case_category_id',
        'patient_id',
        'source_type',
        'charity_id',
        'medical_facility_id',
        'required_amount',
        'collected_amount',
        'verification_status',
        'funding_status',
        'rejection_reason',
        'deadline',
<<<<<<< HEAD
        'published_at'
=======
        'published_at',
>>>>>>> origin/enas
    ];
    protected function casts(): array
    {
        return [
            'required_amount' => 'decimal:2',
            'collected_amount' => 'decimal:2',
            'deadline' => 'date',
            'published_at' => 'datetime',
        ];
    }
<<<<<<< HEAD
    
=======
    public function user():BelongsTo
    {
        return $this->belongsTo(User::class);
    }
>>>>>>> origin/enas
    public function caseCategory():BelongsTo
    {
        return $this->belongsTo(CaseCategory::class);
    }
    public function caseDocuments():HasMany
    {
    return $this->hasMany(CaseDocument::class);
    }
    public function casePriorityScore():HasOne
    {
        return $this->hasOne(CasePriorityScore::class);
    }
<<<<<<< HEAD

=======
    public function caseReviews():HasMany
    {
        return $this->hasMany(CaseReview::class);
    }
>>>>>>> origin/enas
    public function caseUpdates():HasMany
    {
        return $this->hasMany(CaseUpdate::class);
    }
    public function charity():BelongsTo
   {
    return $this->belongsTo(Charity::class);
   }
   public function donations():HasMany
   {
    return $this->hasMany(Donation::class);
   }
<<<<<<< HEAD

=======
   public function donors():BelongsToMany
   {
    return $this->belongsToMany(Donor::class, 'donor_interactions')
        ->using(DonorInteraction::class)
        ->withPivot(['id', 'interaction_type', 'created_at']);
   }
>>>>>>> origin/enas
   public function fieldVerification():HasOne
   {
    return $this->hasOne(FieldVerification::class);
   }
   public function financialLedgers():HasMany
   {
    return $this->hasMany(FinancialLedger::class);
   }
   public function notifications():HasMany
   {
    return $this->hasMany(Notification::class);
   }

<<<<<<< HEAD
   public function medicalFacility():BelongsTo
   {
    return $this->belongsTo(MedicalFacility::class);
=======
   public function partner():BelongsTo
   {
    return $this->belongsTo(Partner::class);
>>>>>>> origin/enas
   }
    public function patient():BelongsTo
    {
        return $this->belongsTo(Patient::class);
    }
}
