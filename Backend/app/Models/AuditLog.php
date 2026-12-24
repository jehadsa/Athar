<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
<<<<<<< HEAD
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class AuditLog extends Model
{
 public const UPDATED_AT = null;
=======

class AuditLog extends Model
{
>>>>>>> origin/main
    protected $fillable = [
        'user_id',
        'action',
        'entity_type',
        'entity_id',
        'old_values',
        'new_values',
        'ip_address',
<<<<<<< HEAD

=======
        'created_at',
>>>>>>> origin/main
    ];
    protected function casts(): array
    {
        return [
            'old_values' => 'array',
            'new_values' => 'array',
<<<<<<< HEAD
        ];
    }
    public function user():BelongsTo
    {
        return $this->belongsTo(User::class);
    }
=======
            'created_at' => 'datetime',
        ];
    }
>>>>>>> origin/main
}
