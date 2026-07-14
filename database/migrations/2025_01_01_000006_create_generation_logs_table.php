<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('generation_logs', function (Blueprint $table) {
            $table->id();
            $table->foreignId('prd_id')->constrained()->cascadeOnDelete();
            $table->enum('stage', ['clarification', 'structure', 'prd', 'tasks']);
            $table->string('model_used')->nullable();
            $table->unsignedInteger('prompt_tokens')->nullable();
            $table->unsignedInteger('completion_tokens')->nullable();
            $table->enum('status', ['pending', 'processing', 'completed', 'failed'])->default('pending');
            $table->text('error_message')->nullable();
            $table->timestamps();

            $table->index(['prd_id', 'stage']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('generation_logs');
    }
};
