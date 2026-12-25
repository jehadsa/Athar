<?php

namespace App\Http\Requests\Api;

use Illuminate\Foundation\Http\FormRequest;

class StoreCaseUpdateRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'medical_case_id' => ['required', 'integer', 'exists:medical_cases,id'],
            'update_type'     => ['required', 'string', 'max:30'],
            'title'           => ['required', 'string', 'max:255'],
            'description'     => ['required', 'string'],
            'attachment_path' => ['nullable', 'string', 'max:500'],
        ];
    }
}
