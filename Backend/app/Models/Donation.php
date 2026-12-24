<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
<<<<<<< HEAD
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasOne;

class Donation extends Model
{
    public $timestamps = false;
=======

class Donation extends Model
{
>>>>>>> origin/main
    protected $fillable = [
        'donor_id',
        'medical_case_id',
        'amount',
        'currency',
        'payment_method',
        'transaction_reference',
        'status',
<<<<<<< HEAD
        'is_anonymous'
=======
        'isanonymous',
        'donated_at',
>>>>>>> origin/main
    ];
    protected function casts(): array
    {
        return [
            'amount' => 'decimal:2',
            'isanonymous' => 'boolean',
            'donated_at' => 'datetime',
        ];
    }
<<<<<<< HEAD
    public function donor():BelongsTo
    {
        return $this->belongsTo(Donor::class);
    }
    public function medicalCase():BelongsTo
    {
        return $this->belongsTo(MedicalCase::class);
    }

=======
>>>>>>> origin/main
}
