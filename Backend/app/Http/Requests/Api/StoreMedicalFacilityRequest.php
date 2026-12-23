<?php

namespace App\Http\Requests\Api;

use App\Models\MedicalFacility;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Support\Facades\Gate;
use Illuminate\Validation\Rule;

class StoreMedicalFacilityRequest extends FormRequest
{
    public function authorize(): bool
    {
        return Gate::forUser($this->user())->allows('create', MedicalFacility::class);
    }

    public function rules(): array
    {
        return [
            'name'                => ['required', 'string', 'max:200'],
            'type'                => ['required', 'string', 'max:30'],
            'specialty'           => ['nullable', 'string', 'max:150'],
            'license_number'      => ['nullable', 'string', 'max:100', 'unique:medical_facilities,license_number'],
            'city'                => ['required', 'string', 'max:100'],
            'address'             => ['required', 'string', 'max:255'],
            'phone'               => ['required', 'string', 'max:30'],
            'is_trusted'          => ['sometimes', 'boolean'],
            'verification_status' => ['sometimes', 'string', Rule::in(['pending', 'verified', 'rejected'])],
        ];
    }
}
