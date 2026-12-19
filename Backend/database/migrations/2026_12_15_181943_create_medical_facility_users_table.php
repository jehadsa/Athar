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
    {Schema::create('medical_facility_user', function (Blueprint $table) {
            $table->id();
<<<<<<< HEAD:Backend/database/migrations/2026_12_15_181943_create_medical_facility_users_table.php
            $table->foreignId('medical_facility_id')->constrained('medical_facilities');
            $table->foreignId('user_id')->constrained('users');
=======
            $table->foreignId('partner_id')->constrained('partners')->onDelete('cascade');
            $table->foreignId('user_id')->constrained('users')->onDelete('cascade');
>>>>>>> origin/enas:Backend/database/migrations/2026_11_17_172942_create_partner_user_table.php
            $table->string('position', 100);

        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
<<<<<<< HEAD:Backend/database/migrations/2026_12_15_181943_create_medical_facility_users_table.php
        Schema::dropIfExists('medical_facility_users');
=======
        Schema::dropIfExists('partner_user');
>>>>>>> origin/enas:Backend/database/migrations/2026_11_17_172942_create_partner_user_table.php
    }
};
