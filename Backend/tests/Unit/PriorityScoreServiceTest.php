<?php

namespace Tests\Unit;

use App\Services\PriorityScoreService;
use PHPUnit\Framework\TestCase;

class PriorityScoreServiceTest extends TestCase
{
    private PriorityScoreService $service;

    protected function setUp(): void
    {
        parent::setUp();
        $this->service = new PriorityScoreService();
    }

    public function test_algorithm_version_is_v1(): void
    {
        $this->assertSame('v1', PriorityScoreService::ALGORITHM_VERSION);
    }

    public function test_calculates_weighted_priority_score_correctly(): void
    {
        // (8 * 0.4) + (5 * 0.4) + (3 * 0.2) = 3.2 + 2.0 + 0.6 = 5.8
        $score = $this->service->calculateTotal(8, 5, 3);

        $this->assertEqualsWithDelta(5.8, $score, 0.0001);
    }

    public function test_handles_minimum_and_maximum_boundary_scores(): void
    {
        // القيم الحدية تثبت أيضاً أن مجموع الأوزان يساوي 1.0
        $this->assertEqualsWithDelta(1.0, $this->service->calculateTotal(1, 1, 1), 0.0001);
        $this->assertEqualsWithDelta(10.0, $this->service->calculateTotal(10, 10, 10), 0.0001);
    }

    public function test_medical_severity_has_higher_weight_than_social_status(): void
    {
        // (9*0.4 + 6*0.4 + 4*0.2 = 6.8) أعلى من (4*0.4 + 6*0.4 + 9*0.2 = 5.8)
        $higherSeverity = $this->service->calculateTotal(9, 6, 4);
        $higherSocial = $this->service->calculateTotal(4, 6, 9);

        $this->assertEqualsWithDelta(6.8, $higherSeverity, 0.0001);
        $this->assertEqualsWithDelta(5.8, $higherSocial, 0.0001);
        $this->assertGreaterThan($higherSocial, $higherSeverity);
    }

    public function test_medical_severity_and_urgency_have_equal_weight(): void
    {
        // كلاهما بوزن 0.4: (9*0.4 + 4*0.4 + 6*0.2 = 6.4)
        $scoreA = $this->service->calculateTotal(9, 4, 6);
        $scoreB = $this->service->calculateTotal(4, 9, 6);

        $this->assertEqualsWithDelta(6.4, $scoreA, 0.0001);
        $this->assertEqualsWithDelta(6.4, $scoreB, 0.0001);
    }
}
