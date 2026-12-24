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
        Schema::create('donors', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->onDelete('cascade');
<<<<<<< HEAD
            $table->foreignId('case_category_id')->nullable()->constrained('case_categories')->onDelete('set null');
            $table->decimal('default_budget', 15, 2)->default(0);
            $table->boolean('is_anonymous_default')->default(false);
            $table->json('saved_cases')->nullable();
=======
            $table->decimal('default_budget', 10, 2)->default(0);
            $table->boolean('is_anonymous_default')->default(false);
>>>>>>> origin/main
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('donors');
    }
};
