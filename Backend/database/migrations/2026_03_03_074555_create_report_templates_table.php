<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::create('report_templates', function (Blueprint $table) {
            $table->id();
            $table->string('code')->unique();   // ngof_program, ngof_project, ngof_donor_mapping, ngof_annual
            $table->string('name');
            $table->json('schema');             // JSON schema of sections/blocks
            $table->longText('system_prompt');  // NGOF writing rules
            $table->boolean('is_active')->default(true);
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('report_templates');
    }
};