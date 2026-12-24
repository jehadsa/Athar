<?php

namespace App\Models;


use Database\Factories\UserFactory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Laravel\Sanctum\HasApiTokens;

class User extends Authenticatable
{
    /** @use HasFactory<UserFactory> */
    use HasFactory, Notifiable,HasApiTokens;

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
<<<<<<< HEAD

=======
        'created_at',
        'updated_at',
        'deleted_at',
>>>>>>> origin/main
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

    public function donor():HasOne
    {
        return $this->hasOne(Donor::class);
    }

    public function notifications():HasMany
    {
        return $this->hasMany(Notification::class);
    }


    public function patient():HasOne
    {
        return $this->hasOne(Patient::class);
    }
    public function expert():HasOne
    {
        return $this->hasOne(Expert::class);
    }
    public function medicalFacilities(): BelongsToMany
    {
        return $this->belongsToMany(MedicalFacility::class, 'medical_facility_user', 'user_id', 'medical_facility_id')
            ->using(MedicalFacilityUser::class)
            ->withPivot('position');
    }
        //فحص الدور او ربطه بمستخدم ما
   public function hasRole(string ...$roles): bool
{
    $roleName = $this->relationLoaded('role')
        ? $this->role?->name
        : $this->role()->value('name');

    return $roleName !== null && in_array($roleName, $roles, true);
}
 }
