<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Donation;
use App\Models\Donor;
use App\Models\FinancialLedger;
use App\Models\MedicalCase;
use App\Services\NotificationService;
use App\Services\PaymentGatewayService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class DonationController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'donor_id'        => ['nullable', 'integer'],
            'medical_case_id' => ['nullable', 'integer'],
            'per_page'        => ['nullable', 'integer', 'min:1', 'max:100'],
        ]);

        $query = Donation::query()->latest('id');

        if (array_key_exists('donor_id', $validated) && $validated['donor_id'] !== null) {
            $query->where('donor_id', $validated['donor_id']);
        }

        if (array_key_exists('medical_case_id', $validated) && $validated['medical_case_id'] !== null) {
            $query->where('medical_case_id', $validated['medical_case_id']);
        }

        return response()->json(
            $query->paginate($validated['per_page'] ?? 15)
        );
    }

    public function store(Request $request): JsonResponse
    {
        $data = $request->validate([
            'donor_id'              => ['required', 'integer', 'exists:donors,id'],
            'medical_case_id'       => ['required', 'integer', 'exists:medical_cases,id'],
            'amount'                => ['required', 'numeric', 'min:1', 'max:9999999999999.99'],
            'currency'              => ['sometimes', 'string', 'size:3'],
            'payment_method'        => ['required', 'string', 'max:50'],
            'transaction_reference' => ['required', 'string', 'max:100', 'unique:donations,transaction_reference'],
            'is_anonymous'          => ['sometimes', 'boolean'],
        ]);

        $case = MedicalCase::findOrFail($data['medical_case_id']);

        if ($case->published_at === null) {
            return response()->json(['message' => 'This case is not published yet.'], 422);
        }

        $donor = Donor::findOrFail($data['donor_id']);

        $data['currency']     = strtoupper($data['currency'] ?? 'USD');
        $data['is_anonymous'] = $data['is_anonymous'] ?? $donor->is_anonymous_default;
        $data['status']       = 'pending';

        return response()->json(Donation::create($data), 201);
    }

    public function show(Donation $donation): JsonResponse
    {
        return response()->json($donation);
    }

    public function complete(
        Donation $donation,
        Request $request,
        PaymentGatewayService $paymentGateway,
        NotificationService $notifications
    ): JsonResponse {
        if (! $request->user()?->hasRole('admin', 'charity_staff')) {
            return response()->json(['message' => 'Forbidden.'], 403);
        }

        return DB::transaction(function () use ($donation, $paymentGateway, $notifications) {
            $lockedDonation = Donation::whereKey($donation->id)->lockForUpdate()->first();

            if (! $lockedDonation) {
                return response()->json(['message' => 'Donation not found.'], 404);
            }

            if ($lockedDonation->status !== 'pending') {
                return response()->json(['message' => 'Only pending donations can be completed.'], 409);
            }

            $case = MedicalCase::whereKey($lockedDonation->medical_case_id)->lockForUpdate()->first();

            if (! $case) {
                return response()->json(['message' => 'Medical case not found.'], 404);
            }

            if ($case->published_at === null) {
                return response()->json(['message' => 'This case is not published yet.'], 422);
            }

            $newTotal = round((float) $case->collected_amount + (float) $lockedDonation->amount, 2);

            if ($newTotal > (float) $case->required_amount) {
                return response()->json(['message' => 'Donation exceeds the remaining amount of this case.'], 422);
            }

            $payment = $paymentGateway->charge(
                (float) $lockedDonation->amount,
                $lockedDonation->currency,
                $lockedDonation->payment_method,
                $lockedDonation->transaction_reference
            );

            if (! ($payment['success'] ?? false)) {
                return response()->json([
                    'message' => $payment['message'] ?? 'Payment gateway declined the transaction.',
                ], 402);
            }

            $isFullyFunded = $newTotal >= (float) $case->required_amount;

            FinancialLedger::create([
                'medical_case_id' => $case->id,
                'entry_type'      => 'credit',
                'amount'          => $lockedDonation->amount,
                'balance_after'   => $newTotal,
                'description'     => 'Donation ' . $lockedDonation->transaction_reference . ' (' . ($payment['gateway_reference'] ?? 'SIM') . ')',
            ]);

            $case->update([
                'collected_amount' => $newTotal,
                'funding_status'   => $isFullyFunded ? 'funded' : 'in_progress',
            ]);

            $lockedDonation->update([
                'status'     => 'completed',
                'donated_at' => now(),
            ]);

            $donorUserId = Donor::whereKey($lockedDonation->donor_id)->value('user_id');

            $notifications->notifyDonationCompleted(
                $case,
                $donorUserId,
                (float) $lockedDonation->amount,
                $lockedDonation->currency,
                $isFullyFunded
            );

            return response()->json($lockedDonation->fresh());
        });
    }
}
