<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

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
        'read_at'
    ];
    protected function casts(): array
    {
        return [
            'is_read' => 'boolean',
            'read_at' => 'datetime',
            'created_at' => 'datetime',
        ];
    }
    public function user():BelongsTo
    {
        return $this->belongsTo(User::class);
    }
    public function medicalCase():BelongsTo
    {
        return $this->belongsTo(MedicalCase::class);
    }
}
