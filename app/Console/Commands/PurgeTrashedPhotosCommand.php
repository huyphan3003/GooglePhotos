<?php

namespace App\Console\Commands;

use App\Models\Photo;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;

class PurgeTrashedPhotosCommand extends Command
{
    /**
     * The name and signature of the console command.
     *
     * @var string
     */
    protected $signature = 'photos:purge-trash {--days= : Ghi đè số ngày lưu trữ trước khi xoá}';

    /**
     * The console command description.
     *
     * @var string
     */
    protected $description = 'Xoá vĩnh viễn các ảnh trong thùng rác đã quá thời hạn lưu giữ';

    /**
     * Execute the console command.
     */
    public function handle(): int
    {
        $days = $this->option('days');
        $retentionDays = $days !== null ? (int) $days : (int) config('media.trash_retention_days', 30);

        if ($retentionDays < 0) {
            $this->error('Số ngày phải lớn hơn hoặc bằng 0.');

            return self::FAILURE;
        }

        $threshold = now()->subDays($retentionDays);

        $query = Photo::onlyTrashed()
            ->with('user')
            ->where(function ($builder) use ($threshold) {
                $builder
                    ->whereNotNull('trashed_at')
                    ->where('trashed_at', '<=', $threshold)
                    ->orWhere(function ($or) use ($threshold) {
                        $or->whereNull('trashed_at')
                            ->where('deleted_at', '<=', $threshold);
                    });
            });

        $count = $query->count();

        if ($count === 0) {
            $this->info('Không có ảnh nào cần xoá.');

            return self::SUCCESS;
        }

        $this->info("Đang xoá {$count} ảnh đã quá hạn...");

        $bar = $this->output->createProgressBar($count);
        $bar->start();

        $query->chunk(100, function ($photos) use ($bar): void {
            DB::transaction(function () use ($photos, $bar): void {
                /** @var \Illuminate\Support\Collection<int, \App\Models\Photo> $photos */
                $photos->each(function (Photo $photo) use ($bar): void {
                    $freedBytes = (int) $photo->size_bytes;
                    $this->deletePhysicalFiles($photo);
                    $photo->forceDelete();

                    if ($photo->user) {
                        $photo->user->decrement('storage_used_bytes', min($freedBytes, $photo->user->storage_used_bytes));
                    }

                    $bar->advance();
                });
            });
        });

        $bar->finish();
        $this->newLine(2);
        $this->info('Đã xoá các ảnh quá hạn khỏi thùng rác.');

        return self::SUCCESS;
    }

    protected function deletePhysicalFiles(Photo $photo): void
    {
        Storage::disk('photos')->delete(array_filter([
            $photo->storage_path,
            $photo->optimized_path,
            $photo->thumbnail_path,
        ]));
    }
}

