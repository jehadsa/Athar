<?php

namespace App\Http\Requests\Api;

use App\Models\MedicalCase;
use Illuminate\Foundation\Http\FormRequest;

class UpdateMedicalCaseRequest extends FormRequest
{
    public function authorize(): bool
    {
        /** @var MedicalCase|null $medicalCase */
        $medicalCase = $this->route('medical_case') ?? $this->route('medicalCase');

        if (! $medicalCase || ! $this->user()?->can('update', $medicalCase)) {
            return false;
        }

        if ($this->has('verification_status')) {
            return $this->user()->can('changeVerificationStatus', $medicalCase);
        }

        return true;
    }

    public function rules(): array
    {
        return [
            'title'               => ['sometimes', 'string', 'max:255'],
            'description'         => ['nullable', 'string'],
            'diagnosis'           => ['nullable', 'string', 'max:255'],
            'treatment_type'      => ['nullable', 'string', 'max:30'],
            'case_category_id'    => ['sometimes', 'integer', 'exists:case_categories,id'],
            'required_amount'     => ['sometimes', 'numeric', 'min:1', 'max:99999999.99'],
            'deadline'            => ['nullable', 'date', 'after:today'],
            'verification_status' => ['sometimes', 'in:pending,verified,rejected'],
            'rejection_reason'    => ['nullable', 'string', 'max:500'],
        ];
    }
}
