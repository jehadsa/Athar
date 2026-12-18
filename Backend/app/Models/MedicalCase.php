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
        'user_id',
        'source_type',
        'charity_id',
        'partner_id',
        'required_amount',
        'collected_amount',
        'verification_status',
        'funding_status',
        'rejection_reason',
        'deadline',
        'published_at',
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
    public function user():BelongsTo
    {
        return $this->belongsTo(User::class);
    }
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
    public function caseReviews():HasMany
    {
        return $this->hasMany(CaseReview::class);
    }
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
   public function donors():BelongsToMany
   {
    return $this->belongsToMany(Donor::class, 'donor_interactions')
        ->using(DonorInteraction::class)
        ->withPivot(['id', 'interaction_type', 'created_at']);
   }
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

   public function partner():BelongsTo
   {
    return $this->belongsTo(Partner::class);
   }
    public function patient():BelongsTo
    {
        return $this->belongsTo(Patient::class);
    }
}
