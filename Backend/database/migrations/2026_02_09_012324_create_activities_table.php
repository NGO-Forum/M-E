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
        Schema::create('activities', function (Blueprint $table) {
            $table->id();
            $table->foreignId('program_id')->constrained()->cascadeOnDelete();
            $table->foreignId('project_id')->constrained()->cascadeOnDelete();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();

            $table->string('activity_code')->nullable();
            $table->string('budget_code')->nullable();
            $table->text('project_goal');

            $table->date('start_date');
            $table->date('end_date');

            $table->decimal('planned_budget', 15, 2)->nullable();
            $table->decimal('annual_budget', 15, 2)->nullable();

            $table->string('component');
            $table->string('status')->default('Planned');

            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('activities');
    }
};
