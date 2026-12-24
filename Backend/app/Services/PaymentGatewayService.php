<?php

namespace App\Services;

use Illuminate\Support\Str;

class PaymentGatewayService
{
    /**
     * محاكاة بوابة الدفع التجريبية (Simulated Payment).
     * في الاختبارات (Tests) نعمل لها Mock لمحاكاة نجاح أو فشل الدفع بدون بوابة حقيقية.
     *
     * @return array{success: bool, gateway_reference: ?string, message: string}
     */
    public function charge(
        float $amount,
        string $currency,
        string $paymentMethod,
        string $transactionReference
    ): array {
        if ($amount <= 0) {
            return [
                'success'           => false,
                'gateway_reference' => null,
                'message'           => 'مبلغ الدفع يجب أن يكون أكبر من صفر.',
            ];
        }

        return [
            'success'           => true,
            'gateway_reference' => 'SIM-' . strtoupper(Str::random(10)),
            'message'           => 'تم تأكيد الدفع التجريبي بنجاح.',
        ];
    }
}
