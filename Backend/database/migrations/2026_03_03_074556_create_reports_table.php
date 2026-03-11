<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::create('reports', function (Blueprint $table) {
            $table->id();

            $table->foreignId('template_id')->constrained('report_templates')->cascadeOnDelete();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();

            $table->json('filters')->nullable();     // scope, program_id, project_id, donor_id, date_from, date_to, etc
            $table->json('report_json');             // generated + edited JSON
            $table->string('title')->nullable();

            $table->enum('status', ['draft', 'generated', 'final'])->default('generated');

            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('reports');
    }
};
