<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
class CaseDocument extends Model
{
    //
     protected $fillable = [
        'medical_case_id',
        'doc_type',
        'file_path',
        'original_name',
        'mime_type',
<<<<<<< HEAD
        'is_confidential'
=======
        'is_confidential',
        'created_at',
        'updated_at'
>>>>>>> origin/main
     ];

     protected $casts = [
        'is_confidential' => 'boolean',
    ];
<<<<<<< HEAD
    public function medicalCase(): BelongsTo
    {
        return $this->belongsTo(MedicalCase::class);
    }

=======
>>>>>>> origin/main

}
