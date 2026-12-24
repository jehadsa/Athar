<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
<<<<<<< HEAD
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Donor extends Model
{
    public $timestamps = false;
    protected $fillable = [
        'user_id',
        'case_category_id',
        'default_budget',
        'is_anonymous_default',
        'saved_cases',
    ];
   protected function casts(): array
 {
    return [
        'default_budget'       => 'decimal:2',
        'is_anonymous_default' => 'boolean',
        'saved_cases'          => 'array',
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
    public function caseCategories():BelongsTo
    {
        return $this->belongsTo(CaseCategory::class, 'donor_case_category', 'donor_id', 'case_category_id');
    }

=======

class Donor extends Model
{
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
>>>>>>> origin/main
}
