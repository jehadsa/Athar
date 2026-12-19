<?php

namespace App\Models;

// use Illuminate\Contracts\Auth\MustVerifyEmail;
use Laravel\Sanctum\HasApiTokens;
use Database\Factories\UserFactory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Override;

class User extends Authenticatable
{
    /** @use HasFactory<UserFactory> */
    use HasApiTokens,HasFactory, Notifiable ;

    /**
     * The attributes that are mass assignable.
     *
     * @var list<string>
     */
    protected $fillable = [
        'role_id',
        'name',
        'email',
        'password',
        'phone',
        'status',
        'email_verified_at',

    ];

    /**
     * The attributes that should be hidden for serialization.
     *
     * @var list<string>
     */
    protected $hidden = [
        'password',
        'remember_token',
    ];

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'password' => 'hashed',
        ];
    }
    public function role()
    {
        return $this->belongsTo(Role::class);
    }
    public function auditLogs(): HasMany
    {
        return $this->hasMany(AuditLog::class);
    }
    public function medicalCases():HasMany
    {
        return $this->hasMany(MedicalCase::class);
    }

    public function charities(): BelongsToMany
    {
        return $this->belongsToMany(Charity::class, 'charity_user', 'user_id', 'charity_id')
            ->using(CharityUser::class)
            ->withPivot(['id', 'position']);
    }

    public function caseUpdates():HasMany
    {
        return $this->hasMany(CaseUpdate::class);
    }
<<<<<<< HEAD

=======
   public function caseReviews():HasMany
    {
        return $this->hasMany(CaseReview::class);
    }
>>>>>>> origin/enas
    public function donor():HasOne
    {
        return $this->hasOne(Donor::class);
    }
<<<<<<< HEAD

    public function notifications():HasMany
    {
        return $this->hasMany(Notification::class);
    }


    public function patient():HasOne
    {
        return $this->hasOne(Patient::class);
    }
=======
>>>>>>> origin/enas
    public function expert():HasOne
    {
        return $this->hasOne(Expert::class);
    }
<<<<<<< HEAD
    public function medicalFacilities(): BelongsToMany
    {
        return $this->belongsToMany(MedicalFacility::class, 'medical_facility_user', 'user_id', 'medical_facility_id')
            ->using(MedicalFacilityUser::class)
            ->withPivot('position');
=======
    public function notifications():HasMany
    {
        return $this->hasMany(Notification::class);
    }
    public function partners():BelongsToMany
    {
        return $this->belongsToMany(Partner::class, 'partner_user', 'user_id', 'partner_id')
            ->using(PartnerUser::class)
            ->withPivot(['id', 'position']);
    }
    public function patient():HasOne
    {
        return $this->hasOne(Patient::class);
>>>>>>> origin/enas
    }
 }
