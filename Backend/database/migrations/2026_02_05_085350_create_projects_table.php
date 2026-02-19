<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {

    public function up(): void
    {
        Schema::create('projects', function (Blueprint $table) {
            $table->id();
            $table->string('project_code')->unique();
            $table->string('project_name');
            $table->text('project_goal');
            $table->date('project_start');
            $table->date('project_end');
            $table->boolean('has_extension')->default(false);
            $table->date('extension_start')->nullable();
            $table->date('extension_end')->nullable();
            $table->timestamps();
        });

        Schema::create('programs', function (Blueprint $table) {
            $table->id();
            $table->string('name')->unique();
            $table->timestamps();
        });

        Schema::create('project_program', function (Blueprint $table) {
            $table->id();
            $table->foreignId('project_id')->constrained()->cascadeOnDelete();
            $table->foreignId('program_id')->constrained()->cascadeOnDelete();
            $table->unique(['project_id', 'program_id']);
        });

        Schema::create('impact_indicators', function (Blueprint $table) {
            $table->id();
            $table->foreignId('project_id')->constrained()->cascadeOnDelete();
            $table->string('indicator');
            $table->string('baseline')->nullable();
            $table->string('target_year')->nullable();
            $table->string('target_value')->nullable();
            $table->timestamps();
        });

        Schema::create('objectives', function (Blueprint $table) {
            $table->id();
            $table->foreignId('project_id')->constrained()->cascadeOnDelete();
            $table->text('outcome');
            $table->timestamps();
        });

        Schema::create('objective_indicators', function (Blueprint $table) {
            $table->id();
            $table->foreignId('objective_id')->constrained()->cascadeOnDelete();
            $table->string('indicator');
            $table->string('baseline')->nullable();
            $table->string('target_year')->nullable();
            $table->string('target_value')->nullable();
            $table->timestamps();
        });

        Schema::create('project_files', function (Blueprint $table) {
            $table->id();
            $table->foreignId('project_id')->constrained()->cascadeOnDelete();
            $table->string('file_path');
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('project_files');
        Schema::dropIfExists('objective_indicators');
        Schema::dropIfExists('objectives');
        Schema::dropIfExists('impact_indicators');
        Schema::dropIfExists('project_program');
        Schema::dropIfExists('programs');
        Schema::dropIfExists('projects');
    }
};
