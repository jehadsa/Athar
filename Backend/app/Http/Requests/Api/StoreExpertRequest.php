<?php

namespace App\Http\Requests\Api;

use App\Models\Expert;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Support\Facades\Gate;
use Illuminate\Validation\Rule;

class StoreExpertRequest extends FormRequest
{
    public function authorize(): bool
    {
        return Gate::forUser($this->user())->allows('create', Expert::class);
    }

    public function rules(): array
    {
        return [
            'user_id'              => ['required', 'integer', 'exists:users,id', 'unique:experts,user_id'],
            'expert_type'          => ['required', 'string', 'max:100'],
            'specialty'            => ['nullable', 'string', 'max:30'],
            'license_number'       => ['nullable', 'string', 'max:255'],
            'years_of_experience'  => ['nullable', 'integer', 'min:0'],
            'verification_status'  => ['sometimes', 'string', Rule::in(['pending', 'verified', 'rejected'])],
            'can_publish_directly' => ['sometimes', 'boolean'],
        ];
    }
}
