<?php

namespace Tests\Feature;

use App\Models\MedicalCase;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class ApiReadinessTest extends TestCase
{
    use RefreshDatabase;

    protected bool $seed = true;

    private function register(string $role, string $email): User
    {
        $this->postJson('/api/auth/register', [
            'name' => 'T', 'email' => $email, 'password' => 'password123', 'password_confirmation' => 'password123',
            'role' => $role, 'date_of_birth' => '1990-01-01', 'gender' => 'male', 'city' => 'Damascus', 'address' => 'x',
        ])->assertCreated();

        return User::where('email', $email)->firstOrFail();
    }

    public function test_case_to_donation_flow_and_permissions(): void
    {
        $patient = $this->register('patient', 'p@t.com');
        $donor = $this->register('donor', 'd@t.com');
        $admin = User::where('email', 'admin@athar.com')->firstOrFail();
        $facility = $this->getJson('/api/public/medical-facilities')->assertOk()->json('0.id');
        $category = \App\Models\CaseCategory::value('id');

        Sanctum::actingAs($patient);
        $id = $this->postJson('/api/medical-cases', [
            'title' => 'C', 'diagnosis' => 'D', 'treatment_type' => 'surgery', 'case_category_id' => $category,
            'medical_facility_id' => $facility, 'source_type' => 'patient', 'required_amount' => 1000,
        ])->assertCreated()->json('id');

        Sanctum::actingAs($donor);
        $this->getJson("/api/medical-cases/$id")->assertForbidden();
        $this->getJson('/api/medical-cases')->assertJsonPath('total', 0);
        $this->patchJson("/api/medical-cases/$id/verification-status", ['status' => 'under_review'])->assertForbidden();
        $this->patchJson("/api/medical-cases/$id/funding-status", ['status' => 'cancelled'])->assertForbidden();
        $this->getJson('/api/field-verifications')->assertJsonPath('total', 0);
        $this->getJson("/api/public/cases/$id")->assertNotFound();

        Sanctum::actingAs($admin);
        foreach (['under_review', 'approved'] as $status) {
            $this->patchJson("/api/medical-cases/$id/verification-status", ['status' => $status])->assertOk();
        }
        $this->getJson("/api/public/cases/$id")->assertOk()->assertJsonMissingPath('patient_id');

        Sanctum::actingAs($patient);
        $this->putJson("/api/medical-cases/$id", ['required_amount' => 5000])->assertForbidden();

        config(['services.payments.allow_simulated' => true]);
        Sanctum::actingAs($donor);
        $donation = $this->postJson('/api/donations', [
            'medical_case_id' => $id, 'amount' => 100, 'payment_method' => 'card', 'transaction_reference' => 'r1',
        ])->assertCreated()->assertJsonPath('currency', 'SYP')->json('id');
        $this->postJson("/api/donations/$donation/complete")->assertOk();
        $this->assertEquals(100, MedicalCase::find($id)->collected_amount);
    }

    public function test_join_request_approval_creates_working_account(): void
    {
        foreach (['charity' => 'c@t.com', 'medical_facility' => 'h@t.com'] as $type => $email) {
            $id = $this->postJson('/api/join-requests', [
                'type' => $type, 'name' => 'Org', 'license_number' => "L-$type", 'city' => 'Homs', 'address' => 'x',
                'phone' => '1', 'email' => $email, 'password' => 'password123', 'password_confirmation' => 'password123',
            ])->assertCreated()->json('id');

            Sanctum::actingAs(User::where('email', 'admin@athar.com')->firstOrFail());
            $this->postJson("/api/join-requests/$id/approve")->assertOk();
            $this->postJson('/api/auth/login', ['email' => $email, 'password' => 'password123'])
                ->assertOk()->assertJsonPath('user.role.name', $type);
        }
    }
}
