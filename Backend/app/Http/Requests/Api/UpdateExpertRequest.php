<?php

namespace App\Http\Requests\Api;

use App\Models\Expert;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Support\Facades\Gate;
use Illuminate\Validation\Rule;

class UpdateExpertRequest extends FormRequest
{
    public function authorize(): bool
    {
        /** @var Expert|null $expert */
        $expert = $this->route('expert');

        if (! $expert instanceof Expert) {
            return false;
        }

        return Gate::forUser($this->user())->allows('update', $expert);
    }

    public function rules(): array
    {
        $isAdmin = ($this->user()?->role ?? null) === 'admin';

        return [
            'expert_type'          => ['sometimes', 'string', 'max:100'],
            'specialty'            => ['nullable', 'string', 'max:30'],
            'license_number'       => ['nullable', 'string', 'max:255'],
            'years_of_experience'  => ['nullable', 'integer', 'min:0'],
            'verification_status'  => [
                $isAdmin ? 'sometimes' : 'prohibited',
                'string',
                Rule::in(['pending', 'verified', 'rejected']),
            ],
            'can_publish_directly' => [
                $isAdmin ? 'sometimes' : 'prohibited',
                'boolean',
            ],
        ];
    }
}
