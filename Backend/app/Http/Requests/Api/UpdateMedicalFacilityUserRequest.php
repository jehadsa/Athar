<?php

namespace App\Http\Requests\Api;

use App\Models\MedicalFacility;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Support\Facades\Gate;
use Illuminate\Validation\Rule;

class UpdateMedicalFacilityUserRequest extends FormRequest
{
    public const POSITIONS = ['manager', 'accountant', 'member'];

    public function authorize(): bool
    {
        /** @var MedicalFacility|null $facility */
        $facility = $this->route('medical_facility');

        if (! $facility instanceof MedicalFacility) {
            return false;
        }

        return Gate::forUser($this->user())->allows('updateStaff', $facility);
    }

    public function rules(): array
    {
        return [
            'position' => ['required', 'string', Rule::in(self::POSITIONS)],
        ];
    }
}
