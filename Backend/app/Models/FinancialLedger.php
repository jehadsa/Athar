<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
<<<<<<< HEAD
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class FinancialLedger extends Model
{
    public $timestamps = false;

    protected $fillable = [
        'medical_case_id',
=======

class FinancialLedger extends Model
{
    protected $fillable = [
        'medical_case_id',
        'donation_id',
>>>>>>> origin/main
        'entry_type',
        'amount',
        'balance_after',
        'description',
<<<<<<< HEAD
    ];

    protected function casts(): array
    {
        return [
            'amount'        => 'decimal:2',
            'balance_after' => 'decimal:2',
            'created_at'    => 'datetime',
        ];
    }

    public function medicalCase(): BelongsTo
    {
        return $this->belongsTo(MedicalCase::class);
    }
=======
        'created_at',
    ];
    protected function casts(): array
    {
        return [
            'amount' => 'decimal:2',
            'balance_after' => 'decimal:2',
            'created_at' => 'datetime',
        ];
    }
>>>>>>> origin/main
}
