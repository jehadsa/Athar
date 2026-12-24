<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('medical_cases', function (Blueprint $table) {
            $table->id();
<<<<<<< HEAD
            $table->string('case_number', 30)->unique();
            $table->string('title');
            $table->text('description')->nullable();
            $table->string('diagnosis');
            $table->string('treatment_type');
            $table->foreignId('case_category_id')->constrained('case_categories')->onDelete('cascade');
            $table->foreignId('medical_facility_id')->constrained('medical_facilities')->onDelete('cascade');
            $table->foreignId('patient_id')->constrained('patients')->onDelete('cascade');
            $table->foreignId('charity_id')->nullable()->constrained('charities')->onDelete('set null');
            $table->string('source_type');

            $table->decimal('required_amount', 10, 2);
            $table->decimal('collected_amount', 10, 2)->default(0);
            $table->string('verification_status', 20)->default('pending');
            $table->string('funding_status', 50)->default('pending');
=======
            $table->string('title');
            $table->text('description')->nullable();
            $table->foreignId('case_category_id')->constrained('case_categories')->onDelete('cascade');
            $table->foreignId('user_id')->constrained('users')->onDelete('cascade');
            $table->string('status');
            $table->decimal('required_amount', 10, 2);
            $table->decimal('collected_amount', 10, 2)->default(0);
            $table->string('verification_status');
            $table->string('funding_status');
>>>>>>> origin/main
            $table->text('rejection_reason')->nullable();
            $table->date('deadline')->nullable();
            $table->timestamp('published_at')->nullable();
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('medical_cases');
    }
};
