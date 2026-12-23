<?php

namespace App\Http\Requests\Api;

use App\Models\Charity;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Support\Facades\Gate;
use Illuminate\Validation\Rule;

class UpdateCharityRequest extends FormRequest
{
    private const VERIFICATION_STATUSES = ['pending', 'verified', 'rejected'];

    public function authorize(): bool
    {
        /** @var Charity|null $charity */
        $charity = $this->route('charity');

        if (! $charity instanceof Charity) {
            return false;
        }

        return Gate::forUser($this->user())->allows('update', $charity);
    }

    public function rules(): array
    {
        /** @var Charity|null $charity */
        $charity = $this->route('charity');
        $charityId = $charity?->id;
        $isAdmin = ($this->user()?->role ?? null) === 'admin';

        return [
            'name'                => ['sometimes', 'string', 'max:200'],
            'registration_number' => [
                'sometimes',
                'string',
                'max:100',
                Rule::unique('charities', 'registration_number')->ignore($charityId),
            ],
            'phone'               => ['sometimes', 'string', 'max:30'],
            'email'               => [
                'nullable',
                'email',
                'max:255',
                Rule::unique('charities', 'email')->ignore($charityId),
            ],
            'address'             => ['nullable', 'string', 'max:255'],
            'license_file'        => ['nullable', 'string', 'max:500'],
            'verification_status' => [
                $isAdmin ? 'sometimes' : 'prohibited',
                'string',
                Rule::in(self::VERIFICATION_STATUSES),
            ],
        ];
    }

    public function validatedPayload(Charity $charity): array
    {
        $data = $this->validated();
        $isAdmin = ($this->user()?->role ?? null) === 'admin';

        if ($isAdmin && array_key_exists('verification_status', $data)) {
            $data['verified_at'] = $data['verification_status'] === 'verified'
                ? ($charity->verified_at ?? now())
                : null;
        }

        return $data;
    }
}
