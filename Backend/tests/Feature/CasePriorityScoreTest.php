<?php

namespace Tests\Feature;

use Illuminate\Foundation\Testing\DatabaseTransactions;
use Tests\Feature\Concerns\SetsUpMedicalCaseFlow;
use Tests\TestCase;

class CasePriorityScoreTest extends TestCase
{
    use DatabaseTransactions, SetsUpMedicalCaseFlow;

    public function test_priority_score_endpoint_calculates_and_validates_bounds(): void
    {
        $case = $this->createMedicalCase();

        $this->postJson("/api/medical-cases/{$case->id}/priority-score", [
            'severity_score' => 0,
            'urgency_score' => 11,
            'social_score' => 5,
        ])->assertStatus(422);

        $response = $this->postJson("/api/medical-cases/{$case->id}/priority-score", [
            'severity_score' => 8,
            'urgency_score' => 5,
            'social_score' => 3,
        ]);

        $response->assertStatus(201);
        $this->assertSame('v1', $response->json('algorithm_version'));
        $this->assertEqualsWithDelta(5.8, (float) $response->json('total_score'), 0.0001);

        $this->assertDatabaseHas('case_priority_scores', [
            'medical_case_id' => $case->id,
            'severity_score' => 8,
            'urgency_score' => 5,
            'social_score' => 3,
            'algorithm_version' => 'v1',
        ]);
    }
}
