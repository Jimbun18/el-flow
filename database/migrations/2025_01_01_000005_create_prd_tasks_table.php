<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('prd_tasks', function (Blueprint $table) {
            $table->id();
            $table->foreignId('prd_version_id')->constrained('prd_versions')->cascadeOnDelete();
            $table->unsignedInteger('phase_number');
            $table->json('tasks'); // array of task strings
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('prd_tasks');
    }
};
