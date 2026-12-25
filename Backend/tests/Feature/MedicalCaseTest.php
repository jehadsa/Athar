<?php

namespace Tests\Feature;

use App\Models\AuditLog;
use App\Models\MedicalCase;
use App\Services\NotificationService;
use Illuminate\Foundation\Testing\DatabaseTransactions;
use Mockery;
use Tests\Feature\Concerns\SetsUpMedicalCaseFlow;
use Tests\TestCase;

class MedicalCaseTest extends TestCase
{
    use DatabaseTransactions, SetsUpMedicalCaseFlow;

    public function test_create_medical_case_creates_audit_log_and_notifies_admins(): void
    {
        $this->mock(NotificationService::class, function ($mock) {
            $mock->shouldReceive('notifyCaseCreated')
                ->once()
                ->with(Mockery::on(
                    fn ($case) => $case instanceof MedicalCase && $case->title === 'Feature Flow Case'
                ));
        });

        $response = $this->postJson('/api/medical-cases', [
            'title' => 'Feature Flow Case',
            'description' => 'Testing case creation flow',
            'diagnosis' => 'Cardiac issue',
            'treatment_type' => 'surgery',
            'case_category_id' => $this->category->id,
            'patient_id' => $this->patient->id,
            'source_type' => 'patient',
            'medical_facility_id' => $this->facility->id,
            'required_amount' => 1000,
            'deadline' => now()->addDays(30)->toDateString(),
        ]);

        $response->assertStatus(201);
        $caseId = $response->json('id');

        $this->assertDatabaseHas('medical_cases', [
            'id' => $caseId,
            'patient_id' => $this->patient->id,
        ]);

        $this->assertDatabaseHas('audit_logs', [
            'user_id' => $this->admin->id,
            'action' => 'case_created',
            'entity_type' => 'MedicalCase',
            'entity_id' => $caseId,
        ]);
    }

    public function test_verification_status_allows_valid_transitions_and_blocks_invalid_jump(): void
    {
        $case = $this->createMedicalCase([
            'verification_status' => 'pending',
            'funding_status' => 'pending',
        ]);

        $this->mock(NotificationService::class, function ($mock) use ($case) {
            $mock->shouldReceive('notifyVerificationChanged')
                ->once()
                ->with(
                    Mockery::on(fn ($c) => $c instanceof MedicalCase && $c->id === $case->id),
                    'under_review',
                    null
                );

            $mock->shouldReceive('notifyVerificationChanged')
                ->once()
                ->with(
                    Mockery::on(fn ($c) => $c instanceof MedicalCase && $c->id === $case->id),
                    'approved',
                    null
                );
        });

        // قفز غير مسموح: pending -> approved
        $this->patchJson("/api/medical-cases/{$case->id}/verification-status", [
            'status' => 'approved',
        ])->assertStatus(422);

        // انتقال صحيح: pending -> under_review
        $this->patchJson("/api/medical-cases/{$case->id}/verification-status", [
            'status' => 'under_review',
        ])->assertStatus(200);

        // انتقال صحيح: under_review -> approved
        $this->patchJson("/api/medical-cases/{$case->id}/verification-status", [
            'status' => 'approved',
        ])->assertStatus(200);

        $fresh = $case->fresh();
        $this->assertSame('approved', $fresh->verification_status);
        $this->assertSame('open', $fresh->funding_status);
        $this->assertNotNull($fresh->published_at);

        $logs = AuditLog::where('entity_type', 'MedicalCase')
            ->where('entity_id', $case->id)
            ->where('action', 'verification_status_changed')
            ->orderBy('id')
            ->get();

        $this->assertCount(2, $logs);
        $this->assertSame('under_review', $logs[1]->old_values['verification_status']);
        $this->assertSame('approved', $logs[1]->new_values['verification_status']);
    }

    public function test_funding_status_blocks_system_statuses_and_unapproved_open(): void
    {
        $case = $this->createMedicalCase([
            'verification_status' => 'pending',
            'funding_status' => 'pending',
        ]);

        // لا يمكن فتح التمويل قبل اعتماد الحالة
        $this->patchJson("/api/medical-cases/{$case->id}/funding-status", [
            'status' => 'open',
        ])->assertStatus(422);

        // الحالات التي يتحكم بها النظام عبر التبرعات فقط
        $this->patchJson("/api/medical-cases/{$case->id}/funding-status", [
            'status' => 'in_progress',
        ])->assertStatus(422);

        $this->patchJson("/api/medical-cases/{$case->id}/funding-status", [
            'status' => 'funded',
        ])->assertStatus(422);

        $case->update(['verification_status' => 'approved']);

        $this->patchJson("/api/medical-cases/{$case->id}/funding-status", [
            'status' => 'open',
        ])->assertStatus(200);

        $this->assertSame('open', $case->fresh()->funding_status);
        $this->assertDatabaseHas('audit_logs', [
            'user_id' => $this->admin->id,
            'action' => 'funding_status_changed',
            'entity_type' => 'MedicalCase',
            'entity_id' => $case->id,
        ]);
    }
}
