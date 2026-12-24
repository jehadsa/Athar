<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
<<<<<<< HEAD
use Illuminate\Database\Eloquent\Relations\BelongsTo;
=======
>>>>>>> origin/main

class Notification extends Model
{
    protected $fillable = [
        'user_id',
        'medical_case_id',
        'type',
        'title',
        'message',
        'channel',
        'is_read',
<<<<<<< HEAD
        'read_at'
=======
        'read_at',
        'created_at',
>>>>>>> origin/main
    ];
    protected function casts(): array
    {
        return [
            'is_read' => 'boolean',
            'read_at' => 'datetime',
            'created_at' => 'datetime',
        ];
    }
<<<<<<< HEAD
    public function user():BelongsTo
    {
        return $this->belongsTo(User::class);
    }
    public function medicalCase():BelongsTo
    {
        return $this->belongsTo(MedicalCase::class);
    }
=======
>>>>>>> origin/main
}
