<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('tasks', function (Blueprint $table) {
            $table->string('assignee_initials', 10)->nullable()->default(null)->change();
            if (Schema::hasColumn('tasks', 'assignees')) {
                $table->json('assignees')->nullable()->change();
            }
        });
    }

    public function down(): void
    {
        Schema::table('tasks', function (Blueprint $table) {
            $table->string('assignee_initials', 10)->nullable(false)->change();
        });
    }
};
