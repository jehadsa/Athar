<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class FinancialLedger extends Model
{
    public $timestamps = false;
    protected $fillable = [
        'medical_case_id',
        'entry_type',
        'amount',
        'balance_after',
        'description'
    ];
    protected function casts(): array
    {
        return [
            'amount' => 'decimal:2',
            'balance_after' => 'decimal:2',
            'created_at' => 'datetime',
        ];
    }
<<<<<<< HEAD
   
=======
    public function donation():BelongsTo
    {
        return $this->belongsTo(Donation::class);
    }
>>>>>>> origin/enas
    public function medical_case():BelongsTo
    {
        return $this->belongsTo(MedicalCase::class);
    }
}
