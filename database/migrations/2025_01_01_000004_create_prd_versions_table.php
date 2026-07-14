<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('prd_versions', function (Blueprint $table) {
            $table->id();
            $table->foreignId('prd_id')->constrained()->cascadeOnDelete();
            $table->unsignedInteger('version_number')->default(1);
            $table->longText('content_markdown');
            $table->boolean('is_active')->default(true);
            $table->timestamps();

            $table->index(['prd_id', 'version_number']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('prd_versions');
    }
};
