<?php

namespace App\Http\Requests\Api;

use Illuminate\Validation\Rule;

use App\Models\Donation;
use Illuminate\Foundation\Http\FormRequest;

class StoreDonationRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->can('create', Donation::class) ?? false;
    }

    protected function prepareForValidation(): void
    {
        $user = $this->user();
        if (! $user) {
            return;
        }

        $isPrivileged = $user->hasRole('admin') || $user->charities()->exists();

        if (! $isPrivileged && $user->donor) {
            $this->merge([
                'donor_id' => $user->donor->id,
            ]);
        }
    }

    public function rules(): array
    {
        $user = $this->user();
        $isPrivileged = $user && ($user->hasRole('admin') || $user->charities()->exists());

        return [
            'donor_id'              => [$isPrivileged ? 'required' : 'nullable', 'integer', 'exists:donors,id'],
            'medical_case_id'       => ['required', 'integer', 'exists:medical_cases,id'],
            'amount'                => ['required', 'numeric', 'min:1', 'max:9999999999999.99'],
            'currency'              => ['sometimes', 'string', Rule::in([config('services.payments.currency')])],
            'payment_method'        => ['required', 'string', 'max:50'],
            'transaction_reference' => ['required', 'string', 'max:100', 'unique:donations,transaction_reference'],
            'is_anonymous'          => ['sometimes', 'boolean'],
        ];
    }
}
