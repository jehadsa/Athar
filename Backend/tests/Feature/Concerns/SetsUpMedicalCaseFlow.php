<?php

namespace Tests\Feature\Concerns;

use App\Models\CaseCategory;
use App\Models\Donor;
use App\Models\MedicalCase;
use App\Models\MedicalFacility;
use App\Models\Patient;
use App\Models\Role;
use App\Models\User;
use Illuminate\Support\Str;
use Laravel\Sanctum\Sanctum;
use PHPUnit\Framework\Assert;

trait SetsUpMedicalCaseFlow
{
    protected User $admin;
    protected CaseCategory $category;
    protected Patient $patient;
    protected MedicalFacility $facility;
    protected Donor $donor;

    protected function setUp(): void
    {
        parent::setUp();

        $adminRoleId = Role::where('name', 'admin')->value('id');
        Assert::assertNotNull($adminRoleId, 'Admin role not found. Run RoleSeeder first.');


        $this->admin = User::where('role_id', $adminRoleId)->firstOrFail();
        $this->category = CaseCategory::firstOrFail();
        $this->patient = Patient::firstOrFail();
        $this->facility = MedicalFacility::firstOrFail();
        $this->donor = Donor::firstOrFail();

        Sanctum::actingAs($this->admin);
    }

    protected function createMedicalCase(array $overrides = []): MedicalCase
    {
        return MedicalCase::create(array_merge([
            'case_number' => 'CASE-TEST-' . strtoupper(Str::random(8)),
            'title' => 'Automated Test Case',
            'description' => 'Case created by feature test',
            'diagnosis' => 'Test diagnosis',
            'treatment_type' => 'surgery',
            'case_category_id' => $this->category->id,
            'patient_id' => $this->patient->id,
            'source_type' => 'patient',
            'medical_facility_id' => $this->facility->id,
            'required_amount' => 1000.00,
            'collected_amount' => 0.00,
            'verification_status' => 'pending',
            'funding_status' => 'pending',
        ], $overrides))->fresh();
    }
}
