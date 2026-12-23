<?php

namespace App\Services;

class PriorityScoreService
{
    public const ALGORITHM_VERSION = 'v1';

    public const SEVERITY_WEIGHT = 0.4;
    public const URGENCY_WEIGHT  = 0.4;
    public const SOCIAL_WEIGHT   = 0.2;

    public function calculateTotal(int $severityScore, int $urgencyScore, int $socialScore): float
    {
        return round(
            ($severityScore * self::SEVERITY_WEIGHT)
            + ($urgencyScore * self::URGENCY_WEIGHT)
            + ($socialScore * self::SOCIAL_WEIGHT),
            2
        );
    }
}
