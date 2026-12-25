<?php

namespace Tests\Feature;

use App\Models\Donation;
use App\Models\FinancialLedger;
use App\Models\MedicalCase;
use App\Services\NotificationService;
use App\Services\PaymentGatewayService;
use Illuminate\Foundation\Testing\DatabaseTransactions;
use Illuminate\Support\Str;
use Mockery;
use Tests\Feature\Concerns\SetsUpMedicalCaseFlow;
use Tests\TestCase;

class DonationFlowTest extends TestCase
{
    use DatabaseTransactions, SetsUpMedicalCaseFlow;

    private function createPendingDonation(MedicalCase $case, float $amount): Donation
    {
        return Donation::create([
            'donor_id' => $this->donor->id,
            'medical_case_id' => $case->id,
            'amount' => $amount,
            'currency' => 'USD',
            'payment_method' => 'card',
            'transaction_reference' => 'TXN-TEST-' . strtoupper(Str::random(10)),
            'status' => 'pending',
        ])->fresh();
    }

    public function test_partial_donation_creates_ledger_updates_case_and_notifies(): void
    {
        $case = $this->createMedicalCase([
            'verification_status' => 'approved',
            'funding_status' => 'open',
            'published_at' => now(),
            'required_amount' => 1000.00,
            'collected_amount' => 0.00,
        ]);
        $donation = $this->createPendingDonation($case, 400.00);

        $this->mock(PaymentGatewayService::class, function ($mock) use ($donation) {
            $mock->shouldReceive('charge')
                ->once()
                ->with(400.0, 'USD', 'card', $donation->transaction_reference)
                ->andReturn([
                    'success' => true,
                    'gateway_reference' => 'SIM-TEST-001',
                    'message' => 'Simulated payment approved.',
                ]);
        });

        $this->mock(NotificationService::class, function ($mock) use ($case) {
            $mock->shouldReceive('notifyDonationCompleted')
                ->once()
                ->with(
                    Mockery::on(fn ($c) => $c instanceof MedicalCase && $c->id === $case->id),
                    $this->donor->user_id,
                    400.0,
                    'USD',
                    false
                );
        });

        $this->postJson("/api/donations/{$donation->id}/complete")
            ->assertStatus(200);

        $this->assertSame('completed', $donation->fresh()->status);

        $freshCase = $case->fresh();
        $this->assertEqualsWithDelta(400.0, (float) $freshCase->collected_amount, 0.0001);
        $this->assertSame('in_progress', $freshCase->funding_status);

        $ledger = FinancialLedger::where('medical_case_id', $case->id)->firstOrFail();
        $this->assertSame('credit', $ledger->entry_type);
        $this->assertEqualsWithDelta(400.0, (float) $ledger->amount, 0.0001);
        $this->assertEqualsWithDelta(400.0, (float) $ledger->balance_after, 0.0001);
        $this->assertStringContainsString('SIM-TEST-001', $ledger->description);
    }

    public function test_final_donation_marks_case_as_funded(): void
    {
        $case = $this->createMedicalCase([
            'verification_status' => 'approved',
            'funding_status' => 'in_progress',
            'published_at' => now(),
            'required_amount' => 1000.00,
            'collected_amount' => 600.00,
        ]);
        $donation = $this->createPendingDonation($case, 400.00);

        $this->mock(PaymentGatewayService::class, function ($mock) use ($donation) {
            $mock->shouldReceive('charge')
                ->once()
                ->with(400.0, 'USD', 'card', $donation->transaction_reference)
                ->andReturn([
                    'success' => true,
                    'gateway_reference' => 'SIM-TEST-002',
                    'message' => 'Simulated payment approved.',
                ]);
        });

        $this->mock(NotificationService::class, function ($mock) use ($case) {
            $mock->shouldReceive('notifyDonationCompleted')
                ->once()
                ->with(
                    Mockery::on(fn ($c) => $c instanceof MedicalCase && $c->id === $case->id),
                    $this->donor->user_id,
                    400.0,
                    'USD',
                    true
                );
        });

        $this->postJson("/api/donations/{$donation->id}/complete")
            ->assertStatus(200);

        $freshCase = $case->fresh();
        $this->assertEqualsWithDelta(1000.0, (float) $freshCase->collected_amount, 0.0001);
        $this->assertSame('funded', $freshCase->funding_status);

        $ledger = FinancialLedger::where('medical_case_id', $case->id)->firstOrFail();
        $this->assertEqualsWithDelta(1000.0, (float) $ledger->balance_after, 0.0001);
        $this->assertStringContainsString('SIM-TEST-002', $ledger->description);
    }

    public function test_failed_payment_returns_402_and_keeps_state_unchanged(): void
    {
        $case = $this->createMedicalCase([
            'verification_status' => 'approved',
            'funding_status' => 'open',
            'published_at' => now(),
            'required_amount' => 1000.00,
            'collected_amount' => 0.00,
        ]);
        $donation = $this->createPendingDonation($case, 400.00);

        $this->mock(PaymentGatewayService::class, function ($mock) {
            $mock->shouldReceive('charge')
                ->once()
                ->andReturn([
                    'success' => false,
                    'gateway_reference' => null,
                    'message' => 'Card declined by simulated gateway.',
                ]);
        });

        $this->mock(NotificationService::class, function ($mock) {
            $mock->shouldNotReceive('notifyDonationCompleted');
        });

        $this->postJson("/api/donations/{$donation->id}/complete")
            ->assertStatus(402);

        $this->assertSame('pending', $donation->fresh()->status);

        $freshCase = $case->fresh();
        $this->assertEqualsWithDelta(0.0, (float) $freshCase->collected_amount, 0.0001);
        $this->assertSame('open', $freshCase->funding_status);
        $this->assertSame(0, FinancialLedger::where('medical_case_id', $case->id)->count());
    }

    public function test_donation_exceeding_remaining_amount_is_rejected_before_charging_gateway(): void
    {
        $case = $this->createMedicalCase([
            'verification_status' => 'approved',
            'funding_status' => 'open',
            'published_at' => now(),
            'required_amount' => 1000.00,
            'collected_amount' => 800.00,
        ]);
        $donation = $this->createPendingDonation($case, 300.00);

        $this->mock(PaymentGatewayService::class, function ($mock) {
            $mock->shouldNotReceive('charge');
        });

        $this->mock(NotificationService::class, function ($mock) {
            $mock->shouldNotReceive('notifyDonationCompleted');
        });

        $this->postJson("/api/donations/{$donation->id}/complete")
            ->assertStatus(422);

        $this->assertSame('pending', $donation->fresh()->status);
        $this->assertSame(0, FinancialLedger::where('medical_case_id', $case->id)->count());
    }
}
