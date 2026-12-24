<?php

namespace App\Models;

<<<<<<< HEAD
use Illuminate\Database\Eloquent\Builder;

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
=======
use Illuminate\Database\Eloquent\Model;

class MedicalCase extends Model
{
>>>>>>> origin/main
    protected $fillable = [
        'case_number',
        'title',
        'description',
<<<<<<< HEAD
        'diagnosis',
        'treatment_type',
        'case_category_id',
        'patient_id',
        'source_type',
        'charity_id',
        'medical_facility_id',
=======
        'treatment_type',
        'case_category_id',
        'patient_id',
        'user_id',
        'source_type',
        'charity_id',
        'partner_id',
>>>>>>> origin/main
        'required_amount',
        'collected_amount',
        'verification_status',
        'funding_status',
        'rejection_reason',
        'deadline',
<<<<<<< HEAD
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

    /** أدمن أو خبير موثّق: يرى كل الحالات */
    public static function seesAll(User $user): bool
    {
        return $user->hasRole('admin')
            || $user->expert()->where('verification_status', 'verified')->exists();
    }

    /** الحالات المرتبطة بالمستخدم: مريضها أو منشأتها أو جمعيتها */
    public function scopeRelatedTo(Builder $query, User $user): Builder
    {
        if (static::seesAll($user)) {
            return $query;
        }

        return $query->where(fn (Builder $q) => $q
            ->whereHas('patient', fn ($p) => $p->where('user_id', $user->id))
            ->orWhereIn('medical_facility_id', $user->medicalFacilities()->pluck('medical_facilities.id'))
            ->orWhereIn('charity_id', $user->charities()->pluck('charities.id')));
    }

    /** المنشورة + المرتبطة بالمستخدم */
    public function scopeVisibleTo(Builder $query, User $user): Builder
    {
        if (static::seesAll($user)) {
            return $query;
        }

        return $query->where(fn (Builder $q) => $q
            ->whereNotNull('published_at')
            ->orWhere(fn (Builder $r) => $r->relatedTo($user)));
    }

    public function isRelatedTo(User $user): bool
    {
        return static::query()->whereKey($this->getKey())->relatedTo($user)->exists();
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
=======
        'published_at',
        'created_at',
        'updated_at',
    ];
>>>>>>> origin/main
}
