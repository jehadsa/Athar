<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Donation extends Model
{
    protected $fillable = [
        'donor_id',
        'medical_case_id',
        'amount',
        'currency',
        'payment_method',
        'transaction_reference',
        'status',
        'is_anonymous',
        'donated_at',
    ];
    protected function casts(): array
    {
        return [
            'amount' => 'decimal:2',
            'is_anonymous' => 'boolean',
            'donated_at' => 'datetime',
        ];
    }
}
