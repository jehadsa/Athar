<?php

namespace App\Http\Requests\Api;

use App\Models\Charity;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Support\Facades\Gate;
use Illuminate\Validation\Rule;

class UpdateCharityUserRequest extends FormRequest
{
    public const POSITIONS = ['manager', 'accountant', 'member'];

    public function authorize(): bool
    {
        /** @var Charity|null $charity */
        $charity = $this->route('charity');

        if (! $charity instanceof Charity) {
            return false;
        }

        return Gate::forUser($this->user())->allows('updateStaff', $charity);
    }

    public function rules(): array
    {
        return [
            'position' => ['required', 'string', Rule::in(self::POSITIONS)],
        ];
    }
}
