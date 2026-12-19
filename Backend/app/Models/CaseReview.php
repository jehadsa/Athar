<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
class CaseReview extends Model
{
    //
    public $timestamps = false;
    protected $fillable = [
        'medical_case_id',
        'user_id',
        'review_type',
        'decision',
        'severity_score',
        'urgency_score',
        'cost_verified',
        'comment'
    ];

    protected $casts = [
       'severity_score' => 'integer',
        'urgency_score'  => 'integer',
        'cost_verified' => 'boolean',
        'reviewed_at' => 'datetime',
    ];
  public function medicalCase(): BelongsTo
    {
        return $this->belongsTo(MedicalCase::class);
    }
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

}
