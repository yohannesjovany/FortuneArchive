<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('posts', function (Blueprint $table) {
            $table->id();
            $table->string('title', 500);
            $table->string('author', 255)->default('Unknown');
            $table->longText('content');
            $table->string('category', 100)->default('General');
            $table->string('source_file', 500)->unique();
            $table->timestamps();

            // Full-text index for search
            $table->fullText(['title', 'content', 'author']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('posts');
    }
};
