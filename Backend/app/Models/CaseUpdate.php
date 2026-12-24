<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
class CaseUpdate extends Model
{
    //
    protected $fillable = [
        'medical_case_id',
        'user_id',
        'update_type',
        'title',
        'description',
        'attachment_path',
    ];
<<<<<<< HEAD
    protected function casts(): array
    {
        return [
            'created_at' => 'datetime',
            'updated_at' => 'datetime',
        ];
    }
  public function medicalCase(): BelongsTo
    {
        return $this->belongsTo(MedicalCase::class);
    }
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

=======


    
>>>>>>> origin/main
}
