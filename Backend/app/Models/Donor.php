<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Donor extends Model
{
    public $timestamps = false;
    protected $fillable = [
        'user_id',
        'default_budget',
        'is_anonymous_default',
    ];
    protected function casts(): array
    {
        return [
            'default_budget' => 'decimal:2',
            'is_anonymous_default' => 'boolean',
        ];
    }
    public function user():BelongsTo
    {
        return $this->belongsTo(User::class);
    }
    public function donations():HasMany
    {
        return $this->hasMany(Donation::class);
    }

    public function medicalCases():BelongsToMany
    {
        return $this->belongsToMany(MedicalCase::class, 'donor_interactions')
            ->using(DonorInteraction::class)
            ->withPivot(['id', 'interaction_type', 'created_at']);
    }
}
