<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('prd_inputs', function (Blueprint $table) {
            $table->id();
            $table->foreignId('prd_id')->constrained()->cascadeOnDelete();
            $table->text('idea_text');
            $table->enum('tech_preference_mode', ['ai_choose', 'manual'])->default('ai_choose');
            $table->json('tech_stack')->nullable(); // {frontend, backend, database, deployment}
            $table->json('clarification_questions')->nullable(); // AI-generated questions
            $table->json('clarification_answers')->nullable(); // User answers
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('prd_inputs');
    }
};
