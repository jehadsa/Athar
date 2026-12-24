<?php

namespace App\Http\Requests\Api;

use App\Models\MedicalFacility;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Support\Facades\Gate;
use Illuminate\Validation\Rule;

class UpdateMedicalFacilityRequest extends FormRequest
{
    public function authorize(): bool
    {
        /** @var MedicalFacility|null $facility */
        $facility = $this->route('medical_facility');

        if (! $facility instanceof MedicalFacility) {
            return false;
        }

        return Gate::forUser($this->user())->allows('update', $facility);
    }

    public function rules(): array
    {
        /** @var MedicalFacility|null $facility */
        $facility = $this->route('medical_facility');
        $user = $this->user();
        $isAdmin = ($user?->role ?? null) === 'admin'
            || (is_object($user) && method_exists($user, 'hasRole') && $user->hasRole('admin'));

        return [
            'name'                => ['sometimes', 'string', 'max:200'],
            'type'                => ['sometimes', 'string', 'max:30'],
            'specialty'           => ['nullable', 'string', 'max:150'],
            'license_number'      => [
                'nullable',
                'string',
                'max:100',
                Rule::unique('medical_facilities', 'license_number')->ignore($facility?->id),
            ],
            'city'                => ['sometimes', 'string', 'max:100'],
            'address'             => ['sometimes', 'string', 'max:255'],
            'phone'               => ['sometimes', 'string', 'max:30'],
            'is_trusted'          => ['prohibited'],
            'verification_status' => [
                $isAdmin ? 'sometimes' : 'prohibited',
                'string',
                Rule::in(['pending', 'verified', 'rejected']),
            ],
        ];
    }
}
