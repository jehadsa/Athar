<?php

namespace App\Http\Requests\Api;

use App\Models\Charity;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Support\Facades\Gate;
use Illuminate\Validation\Rule;

class StoreCharityUserRequest extends FormRequest
{
    public const POSITIONS = ['manager', 'accountant', 'member'];

    public function authorize(): bool
    {
        /** @var Charity|null $charity */
        $charity = $this->route('charity');

        if (! $charity instanceof Charity) {
            return false;
        }

        return Gate::forUser($this->user())->allows('addStaff', $charity);
    }

    public function rules(): array
    {
        /** @var Charity|null $charity */
        $charity = $this->route('charity');
        $charityId = $charity?->id;

        return [
            'user_id'  => [
                'required',
                'integer',
                'exists:users,id',
                Rule::unique('charity_user', 'user_id')->where('charity_id', $charityId),
            ],
            'position' => ['required', 'string', Rule::in(self::POSITIONS)],
        ];
    }
}
