<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;

class MedicalCase extends Model
{
     public const VERIFICATION_TRANSITIONS = [
        'pending'        => ['under_review'],
        'under_review'   => ['approved', 'rejected', 'needs_revision'],
        'needs_revision' => ['pending'],
        'approved'       => [],
        'rejected'       => ['under_review'],
    ];

    public const FUNDING_TRANSITIONS = [
         'pending'     => ['open', 'cancelled'],
         'open'        => ['in_progress', 'funded', 'closed', 'cancelled'],
         'in_progress' => ['funded', 'closed', 'cancelled'],
         'funded'      => ['closed'],
         'closed'      => [],
         'cancelled'   => [],
    ];
        
    public const SYSTEM_FUNDING_STATUSES = ['in_progress', 'funded'];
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
        'published_at'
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

   public function medicalFacility():BelongsTo
   {
    return $this->belongsTo(MedicalFacility::class);
   }
    public function patient():BelongsTo
    {
        return $this->belongsTo(Patient::class);
    }
}
