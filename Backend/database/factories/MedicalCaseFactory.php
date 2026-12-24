<?php

namespace Database\Factories;

use App\Models\CaseCategory;
use App\Models\MedicalCase;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<MedicalCase>
 */
class MedicalCaseFactory extends Factory
{
    protected $model = MedicalCase::class;

    public function definition(): array
    {
        return [
            'title' => 'حالة طبية #' . $this->faker->unique()->numberBetween(1000, 9999),
            'description' => $this->faker->paragraph(),
            'case_category_id' => CaseCategory::inRandomOrder()->first()?->id ?? CaseCategory::factory(),
            'user_id' => User::inRandomOrder()->first()?->id ?? User::factory(),
            'status' => 'pending',
            'required_amount' => $this->faker->randomFloat(2, 200, 5000),
            'collected_amount' => 0,
            'verification_status' => 'unverified',
            'funding_status' => 'unfunded',
            'rejection_reason' => null,
            'deadline' => $this->faker->dateTimeBetween('+15 days', '+3 months')->format('Y-m-d'),
            'published_at' => null,
        ];
    }

    /**
     * حالة منشورة ومقبولة وقيد التمويل
     */
    public function published(): static
    {
        return $this->state(fn () => [
            'status' => 'approved',
            'verification_status' => 'verified',
            'funding_status' => 'partial',
            'published_at' => now(),
        ]);
    }

    /**
     * حالة مرفوضة مع سبب رفض
     */
    public function rejected(): static
    {
        return $this->state(fn () => [
            'status' => 'rejected',
            'verification_status' => 'rejected',
            'rejection_reason' => 'بيانات أو تقارير طبية غير مكتملة',
        ]);
    }
}
