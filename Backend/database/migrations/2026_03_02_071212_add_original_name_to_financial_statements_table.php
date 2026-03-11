<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::table('financial_statements', function (Blueprint $table) {
            $table->string('original_name')->nullable()->after('attachment');
        });
    }

    public function down(): void
    {
        Schema::table('financial_statements', function (Blueprint $table) {
            $table->dropColumn('original_name');
        });
    }
};