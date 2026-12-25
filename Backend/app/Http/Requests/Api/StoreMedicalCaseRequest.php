<?php

namespace App\Http\Requests\Api;

use App\Models\MedicalCase;
use Illuminate\Foundation\Http\FormRequest;

class StoreMedicalCaseRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->can('create', MedicalCase::class) ?? false;
    }

    protected function prepareForValidation(): void
    {
        $user = $this->user();

        // المريض لا يرسل patient_id: يؤخذ من حسابه
        if ($user && ! $user->hasRole('admin')
            && ! $user->medicalFacilities()->exists() && ! $user->charities()->exists()
            && $user->patient) {
            $this->merge(['patient_id' => $user->patient->id, 'source_type' => 'patient', 'charity_id' => null]);
        }
    }

    public function rules(): array
    {
        return [
            'title'               => ['required', 'string', 'max:255'],
            'description'         => ['nullable', 'string'],
            'diagnosis'           => ['required', 'string', 'max:255'],
            'treatment_type'      => ['required', 'string', 'max:30'],
            'case_category_id'    => ['required', 'integer', 'exists:case_categories,id'],
            'patient_id'          => ['required', 'integer', 'exists:patients,id'],
            'source_type'         => ['required', 'in:patient,charity,medical_facility'],
            'charity_id'          => ['required_if:source_type,charity', 'nullable', 'integer', 'exists:charities,id'],
            'medical_facility_id' => ['required', 'integer', 'exists:medical_facilities,id'],
            'required_amount'     => ['required', 'numeric', 'min:1', 'max:99999999.99'],
            'deadline'            => ['nullable', 'date', 'after:today'],
        ];
    }
}
