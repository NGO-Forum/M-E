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
        Schema::create('impact_reports', function (Blueprint $table) {
            $table->id();
            $table->foreignId('project_id')->constrained()->cascadeOnDelete();
            $table->foreignId('program_id')->constrained()->cascadeOnDelete();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->date('report_date')->default(now());
            $table->timestamps();
        });

                Schema::create('impact_report_indicators', function (Blueprint $table) {
            $table->id();

            $table->foreignId('impact_report_id')
                ->constrained()
                ->cascadeOnDelete();

            $table->unsignedBigInteger('impact_indicator_id')->nullable();

            $table->foreign('impact_indicator_id')
                ->references('id')
                ->on('impact_indicators')
                ->nullOnDelete();

            $table->string('name');
            $table->string('year')->nullable();

            $table->decimal('reported_value', 10, 2)->nullable();
            $table->unsignedTinyInteger('progress')->nullable();
            $table->timestamps();
        });



        Schema::create('outcome_report_indicators', function (Blueprint $table) {
            $table->id();

            $table->foreignId('impact_report_id')
                ->constrained()
                ->cascadeOnDelete();

            $table->unsignedBigInteger('objective_indicator_id')->nullable();

            $table->foreign('objective_indicator_id')
                ->references('id')
                ->on('objective_indicators')
                ->nullOnDelete();

            $table->string('name');
            $table->string('year')->nullable();
            
            $table->decimal('reported_value', 10, 2)->nullable();
            $table->unsignedTinyInteger('progress')->nullable();
            $table->timestamps();
        });

        Schema::create('outcome_target_reports', function (Blueprint $table) {
            $table->id();
            $table->foreignId('impact_report_id')->constrained()->cascadeOnDelete();
            $table->text('description');
            $table->timestamps();
        });

    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('outcome_target_reports');
        Schema::dropIfExists('outcome_report_indicators');
        Schema::dropIfExists('impact_report_indicators');
        Schema::dropIfExists('impact_reports');
    }
};

