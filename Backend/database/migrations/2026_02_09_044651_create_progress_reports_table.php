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
        Schema::create('progress_reports', function (Blueprint $table) {
            $table->id();

            $table->foreignId('activity_id')
                ->nullable()
                ->constrained()
                ->nullOnDelete();

            $table->foreignId('user_id')
                ->constrained()
                ->cascadeOnDelete();

            $table->enum('report_type', ['project', 'event']);

            $table->date('report_date');
            $table->string('status')->default('In Progress');

            // Event-only
            $table->string('event_name')->nullable();
            $table->string('program')->nullable();
            $table->string('organizer')->nullable();

            // Narrative
            $table->text('notes')->nullable();
            $table->string('when')->nullable();
            $table->string('where')->nullable();
            $table->text('challenges')->nullable();
            $table->text('lessons')->nullable();
            $table->text('solution')->nullable();

            // Media
            $table->string('media_url')->nullable();

            $table->timestamps();
        });

        Schema::create('progress_donors', function (Blueprint $table) {
            $table->id();
            $table->foreignId('progress_report_id')->constrained()->cascadeOnDelete();
            $table->string('donor_code');
            $table->text('remarks')->nullable();
            $table->timestamps();
        });

        Schema::create('progress_achievements', function (Blueprint $table) {
            $table->id();
            $table->foreignId('progress_report_id')->constrained()->cascadeOnDelete();
            $table->year('year');
            $table->text('description');
            $table->timestamps();
        });

        Schema::create('progress_attendances', function (Blueprint $table) {
            $table->id();
            $table->foreignId('progress_report_id')->constrained()->cascadeOnDelete();

            // Gender
            $table->integer('male')->default(0);
            $table->integer('female')->default(0);
            $table->integer('other')->default(0);

            // Community groups
            $table->integer('lgbtqia')->default(0);
            $table->integer('indigenous')->default(0);
            $table->integer('pwd')->default(0);
            $table->integer('monks')->default(0);
            $table->integer('youth')->default(0);
            $table->integer('community_other')->default(0);

            // Institutional
            $table->integer('organizations')->default(0);
            $table->integer('ministries')->default(0);
            $table->integer('communities')->default(0);
            $table->integer('governments')->default(0);
            $table->integer('institutional_other')->default(0);

            $table->timestamps();
        });

        Schema::create('progress_files', function (Blueprint $table) {
            $table->id();
            $table->foreignId('progress_report_id')->constrained()->cascadeOnDelete();
            $table->string('file_path');
            $table->string('type'); // image | document
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('progress_reports');
        Schema::dropIfExists('progress_donors');
        Schema::dropIfExists('progress_achievements');
        Schema::dropIfExists('progress_attendances');
        Schema::dropIfExists('progress_files');
    }
};
