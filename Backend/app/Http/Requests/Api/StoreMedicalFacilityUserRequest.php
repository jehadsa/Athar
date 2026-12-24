<?php

namespace App\Http\Requests\Api;

use App\Models\MedicalFacility;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Support\Facades\Gate;
use Illuminate\Validation\Rule;

class StoreMedicalFacilityUserRequest extends FormRequest
{
    public const POSITIONS = ['manager', 'accountant', 'member'];

    public function authorize(): bool
    {
        /** @var MedicalFacility|null $facility */
        $facility = $this->route('medical_facility');

        if (! $facility instanceof MedicalFacility) {
            return false;
        }

        return Gate::forUser($this->user())->allows('addStaff', $facility);
    }

    public function rules(): array
    {
        /** @var MedicalFacility|null $facility */
        $facility = $this->route('medical_facility');

        return [
            'user_id'  => [
                'required',
                'integer',
                'exists:users,id',
                Rule::unique('medical_facility_user', 'user_id')
                    ->where('medical_facility_id', $facility?->id),
            ],
            'position' => ['required', 'string', Rule::in(self::POSITIONS)],
        ];
    }
}
