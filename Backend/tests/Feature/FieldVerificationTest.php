<?php

namespace Tests\Feature;

use App\Models\MedicalCase;
use App\Services\NotificationService;
use Illuminate\Foundation\Testing\DatabaseTransactions;
use Mockery;
use Tests\Feature\Concerns\SetsUpMedicalCaseFlow;
use Tests\TestCase;

class FieldVerificationTest extends TestCase
{
    use DatabaseTransactions, SetsUpMedicalCaseFlow;

    public function test_field_verification_store_creates_audit_log_and_notifies(): void
    {
        $case = $this->createMedicalCase();

        $this->mock(NotificationService::class, function ($mock) use ($case) {
            $mock->shouldReceive('notifyFieldVerificationRecorded')
                ->once()
                ->with(
                    Mockery::on(fn ($c) => $c instanceof MedicalCase && $c->id === $case->id),
                    'medical',
                    true,
                    false
                );
        });

        $response = $this->postJson('/api/field-verifications', [
            'medical_case_id' => $case->id,
            'verification_type' => 'medical',
            'medical_approved' => true,
            'financial_approved' => false,
            'notes' => 'Checked medical records on site.',
        ]);

        $response->assertStatus(201);
        $verificationId = $response->json('id');

        $this->assertDatabaseHas('field_verifications', [
            'id' => $verificationId,
            'medical_case_id' => $case->id,
            'medical_approved' => 1,
            'financial_approved' => 0,
        ]);

        $this->assertDatabaseHas('audit_logs', [
            'user_id' => $this->admin->id,
            'action' => 'field_verification_recorded',
            'entity_type' => 'FieldVerification',
            'entity_id' => $verificationId,
        ]);
    }
}
