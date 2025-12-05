<?php

namespace App\Console\Commands;

use App\Models\Photo;
use App\Services\PhotoUploadService;
use Illuminate\Console\Command;

class ReprocessPhotosCommand extends Command
{
    /**
     * The name and signature of the console command.
     *
     * @var string
     */
    protected $signature = 'photos:reprocess
        {--all : Bắt buộc tái xử lý tất cả ảnh, kể cả đã có thumbnail}
        {--uuid=* : Chỉ tái xử lý các ảnh với UUID cụ thể}
        {--chunk=100 : Số lượng ảnh xử lý mỗi lô}';

    /**
     * The console command description.
     *
     * @var string
     */
    protected $description = 'Tái xử lý ảnh đã tải lên để tạo lại thumbnail, ảnh tối ưu và metadata';

    /**
     * Execute the console command.
     */
    public function handle(PhotoUploadService $photos): int
    {
        $uuids = array_filter((array) $this->option('uuid'));
        $force = (bool) $this->option('all');
        $chunkSize = max(1, (int) $this->option('chunk'));

        $query = Photo::query()->where('media_type', '!=', 'video');

        if (! empty($uuids)) {
            $query->whereIn('uuid', $uuids);
        } elseif (! $force) {
            $query->where(function ($builder) {
                $builder
                    ->whereNull('thumbnail_path')
                    ->orWhereNull('optimized_path')
                    ->orWhere('width', '=', 0)
                    ->orWhere('height', '=', 0);
            });
        }

        $total = $query->count();

        if ($total === 0) {
            $this->info('Không tìm thấy ảnh nào cần tái xử lý.');

            return self::SUCCESS;
        }

        $this->info("Bắt đầu tái xử lý {$total} ảnh...");
        $progress = $this->output->createProgressBar($total);
        $progress->start();

        $failures = 0;

        $query->chunk($chunkSize, function ($chunk) use ($photos, $progress, $force, &$failures): void {
            /** @var \Illuminate\Support\Collection<int, \App\Models\Photo> $chunk */
            $chunk->each(function (Photo $photo) use ($photos, $progress, $force, &$failures): void {
                try {
                    $photos->reprocess($photo, $force);
                } catch (\Throwable $exception) {
                    report($exception);
                    $failures++;
                } finally {
                    $progress->advance();
                }
            });
        });

        $progress->finish();
        $this->newLine(2);

        $this->info(sprintf('Hoàn thành. Thành công: %d • Thất bại: %d', $total - $failures, $failures));

        return $failures === 0 ? self::SUCCESS : self::FAILURE;
    }
}


