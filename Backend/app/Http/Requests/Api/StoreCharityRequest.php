<?php

namespace App\Http\Requests\Api;

use App\Models\Charity;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Support\Facades\Gate;
use Illuminate\Validation\Rule;

class StoreCharityRequest extends FormRequest
{
    private const VERIFICATION_STATUSES = ['pending', 'verified', 'rejected'];

    public function authorize(): bool
    {
        return Gate::forUser($this->user())->allows('create', Charity::class);
    }

    public function rules(): array
    {
        $isAdmin = ($this->user()?->role ?? null) === 'admin';

        return [
            'name'                => ['required', 'string', 'max:200'],
            'registration_number' => ['required', 'string', 'max:100', 'unique:charities,registration_number'],
            'phone'               => ['required', 'string', 'max:30'],
            'email'               => ['nullable', 'email', 'max:255', 'unique:charities,email'],
            'address'             => ['nullable', 'string', 'max:255'],
            'license_file'        => ['nullable', 'string', 'max:500'],
            'verification_status' => [
                $isAdmin ? 'sometimes' : 'prohibited',
                'string',
                Rule::in(self::VERIFICATION_STATUSES),
            ],
        ];
    }

    public function validatedPayload(): array
    {
        $data = $this->validated();
        $isAdmin = ($this->user()?->role ?? null) === 'admin';

        if (! $isAdmin) {
            $data['verification_status'] = 'pending';
        } elseif (($data['verification_status'] ?? 'pending') === 'verified') {
            $data['verified_at'] = now();
        }

        return $data;
    }
}
