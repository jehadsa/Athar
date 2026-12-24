<?php

namespace App\Http\Requests\Api;

use App\Models\MedicalCase;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateMedicalCaseStatusRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user() !== null;
    }

    public function rules(): array
    {
        $isVerificationRoute = $this->routeIs('*verification-status')
            || str_contains((string) $this->path(), 'verification-status');

        if ($isVerificationRoute) {
            return [
                'status'           => ['required', 'string', Rule::in(array_keys(MedicalCase::VERIFICATION_TRANSITIONS))],
                'rejection_reason' => ['required_if:status,rejected,needs_revision', 'nullable', 'string', 'max:1000'],
            ];
        }

        return [
            'status' => ['required', 'string', Rule::in(array_keys(MedicalCase::FUNDING_TRANSITIONS))],
        ];
    }
}
