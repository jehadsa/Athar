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
        Schema::create('financial_ledgers', function (Blueprint $table) {
            $table->id();
            $table->foreignId('medical_case_id')->constrained()->onDelete('cascade');
            $table->enum('entry_type', ['credit', 'debit']);
<<<<<<< HEAD
            $table->decimal('amount', 15, 2);
            $table->decimal('balance_after', 15, 2);
=======
            $table->decimal('amount', 10, 2);
            $table->decimal('balance_after', 10, 2);
>>>>>>> origin/main
            $table->text('description')->nullable();
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('financial_ledgers');
    }
};
