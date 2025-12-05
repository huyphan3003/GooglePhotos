<?php

namespace App\Jobs;

use App\Models\Photo;
use App\Services\PhotoUploadService;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Bus\Dispatchable;
use Illuminate\Queue\InteractsWithQueue;
use Illuminate\Queue\SerializesModels;
use Illuminate\Support\Facades\Log;

class OptimizePhotoJob implements ShouldQueue
{
    use Dispatchable, InteractsWithQueue, Queueable, SerializesModels;

    public function __construct(
        public Photo $photo,
        public bool $force = false,
    ) {
    }

    public function handle(PhotoUploadService $uploadService): void
    {
        try {
            $uploadService->reprocess($this->photo, $this->force);
            Log::info('photo-optimized', [
                'photo_id' => $this->photo->id,
                'force' => $this->force,
            ]);
        } catch (\Throwable $e) {
            Log::error('photo-optimize-job-failed', [
                'photo_id' => $this->photo->id,
                'message' => $e->getMessage(),
                'exception' => $e,
            ]);

            throw $e;
        }
    }

    public function failed(\Throwable $exception): void
    {
        Log::error('photo-optimize-job-failed-permanently', [
            'photo_id' => $this->photo->id,
            'message' => $exception->getMessage(),
        ]);
    }
}


