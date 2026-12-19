<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasOne;

class Donation extends Model
{
    public $timestamps = false;
    protected $fillable = [
        'donor_id',
        'medical_case_id',
        'amount',
        'currency',
        'payment_method',
        'transaction_reference',
        'status',
<<<<<<< HEAD
        'isanonymous'
=======
        'is_anonymous',
        'donated_at',
>>>>>>> origin/enas
    ];
    protected function casts(): array
    {
        return [
            'amount' => 'decimal:2',
            'is_anonymous' => 'boolean',
            'donated_at' => 'datetime',
        ];
    }
    public function donor():BelongsTo
    {
        return $this->belongsTo(Donor::class);
    }
    public function medicalCase():BelongsTo
    {
        return $this->belongsTo(MedicalCase::class);
    }
<<<<<<< HEAD
   
=======
    public function financial_ledger():HasOne
    {
        return $this->hasOne(FinancialLedger::class);
    }
>>>>>>> origin/enas
}
