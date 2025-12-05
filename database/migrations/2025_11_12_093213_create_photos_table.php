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
        Schema::create('photos', function (Blueprint $table) {
            $table->id();
            $table->uuid('uuid')->unique();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->string('title')->nullable();
            $table->text('description')->nullable();
            $table->string('original_filename');
            $table->string('storage_path');
            $table->string('thumbnail_path')->nullable();
            $table->string('optimized_path')->nullable();
            $table->string('mime_type');
            $table->enum('media_type', ['photo', 'video', 'gif'])->default('photo');
            $table->unsignedBigInteger('size_bytes');
            $table->unsignedInteger('width')->nullable();
            $table->unsignedInteger('height')->nullable();
            $table->unsignedInteger('duration_seconds')->nullable();
            $table->timestamp('captured_at')->nullable();
            $table->string('camera_make')->nullable();
            $table->string('camera_model')->nullable();
            $table->decimal('latitude', 10, 7)->nullable();
            $table->decimal('longitude', 10, 7)->nullable();
            $table->string('location_name')->nullable();
            $table->boolean('is_favorite')->default(false);
            $table->boolean('is_private')->default(false);
            $table->string('checksum')->nullable()->index();
            $table->json('metadata')->nullable();
            $table->string('processing_status')->default('completed');
            $table->text('processing_error')->nullable();
            $table->timestamp('trashed_at')->nullable();
            $table->softDeletes();
            $table->timestamps();

            $table->index(['user_id', 'captured_at']);
            $table->index(['user_id', 'created_at']);
            $table->index(['user_id', 'trashed_at']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('photos');
    }
};
