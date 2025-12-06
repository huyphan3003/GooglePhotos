<?php

namespace App\Services;

use App\Models\Photo;
use App\Models\User;
use App\Services\AutoAlbumService;
use Carbon\Carbon;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Arr;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Intervention\Image\Drivers\Gd\Driver as GdDriver;
use Intervention\Image\ImageManager;
use Intervention\Image\Interfaces\ImageInterface;
use UnexpectedValueException;

class PhotoUploadService
{
    protected ?ImageManager $images;
    protected AutoAlbumService $autoAlbums;
    protected bool $gdAvailable;

    public function __construct(AutoAlbumService $autoAlbums)
    {
        $this->autoAlbums = $autoAlbums;
        $this->gdAvailable = extension_loaded('gd');
        
        if ($this->gdAvailable) {
            try {
                $this->images = new ImageManager(new GdDriver());
            } catch (\Throwable $e) {
                logger()->warning('gd-driver-initialization-failed', ['message' => $e->getMessage()]);
                $this->gdAvailable = false;
                $this->images = null;
            }
        } else {
            $this->images = null;
        }
    }

    public function store(User $user, UploadedFile $file): Photo
    {
        return DB::transaction(function () use ($user, $file) {
            $mediaType = $this->detectMediaType($file);
            $now = now();
            $baseDirectory = $now->format('Y/m/d');
            $uuid = (string) Str::uuid();
            $extension = strtolower($file->getClientOriginalExtension() ?: $file->extension());
            $originalPath = "$baseDirectory/{$uuid}.{$extension}";

            $storedOriginalPath = $file->storeAs($baseDirectory, "{$uuid}.{$extension}", 'photos');
            if (! $storedOriginalPath) {
                throw new UnexpectedValueException('Không thể lưu tệp tải lên.');
            }

            $thumbnailPath = null;
            $optimizedPath = null;
            $width = null;
            $height = null;

            $metadata = $this->extractMetadata($file, $mediaType);

            if (($mediaType === 'photo' || $mediaType === 'gif') && $this->gdAvailable && $this->images) {
                try {
                    $image = $this->images->read($file->getRealPath());
                    $width = $image->width();
                    $height = $image->height();

                    if ($optimizedBinary = $this->createOptimizedImage($image)) {
                        $optimizedPath = "$baseDirectory/{$uuid}-optimized.jpg";
                        Storage::disk('photos')->put($optimizedPath, $optimizedBinary);
                    }

                    if ($thumbnailBinary = $this->createThumbnail($image)) {
                        $thumbnailPath = "$baseDirectory/{$uuid}-thumb.jpg";
                        Storage::disk('photos')->put($thumbnailPath, $thumbnailBinary);
                    }
                } catch (\Throwable $e) {
                    logger()->warning('image-processing-failed', [
                        'file' => $file->getClientOriginalName(),
                        'message' => $e->getMessage(),
                    ]);
                    // Continue without thumbnails/optimization if processing fails
                }
            }

            $sizeBytes = Storage::disk('photos')->size($storedOriginalPath) ?? $file->getSize();
            if ($optimizedPath) {
                $sizeBytes += Storage::disk('photos')->size($optimizedPath) ?? 0;
            }
            if ($thumbnailPath) {
                $sizeBytes += Storage::disk('photos')->size($thumbnailPath) ?? 0;
            }

            if ($user->storage_limit_bytes && ($user->storage_used_bytes + $sizeBytes) > $user->storage_limit_bytes) {
                $this->cleanupOnFailure($storedOriginalPath, $optimizedPath, $thumbnailPath);

                throw 
                    \Illuminate\Validation\ValidationException::withMessages([
                        'files' => 'Dung lượng của bạn đã vượt giới hạn cho phép.',
                    ]);
            }

            $photo = Photo::create([
                'user_id' => $user->id,
                'uuid' => $uuid,
                'title' => pathinfo($file->getClientOriginalName(), PATHINFO_FILENAME),
                'original_filename' => $file->getClientOriginalName(),
                'storage_path' => $storedOriginalPath,
                'thumbnail_path' => $thumbnailPath,
                'optimized_path' => $optimizedPath,
                'mime_type' => $file->getMimeType(),
                'media_type' => $mediaType,
                'size_bytes' => $sizeBytes,
                'width' => $width,
                'height' => $height,
                'duration_seconds' => Arr::get($metadata, 'duration'),
                'captured_at' => Arr::get($metadata, 'captured_at'),
                'camera_make' => Arr::get($metadata, 'camera_make'),
                'camera_model' => Arr::get($metadata, 'camera_model'),
                'latitude' => Arr::get($metadata, 'latitude'),
                'longitude' => Arr::get($metadata, 'longitude'),
                'location_name' => Arr::get($metadata, 'location'),
                'checksum' => Arr::get($metadata, 'checksum'),
                'metadata' => Arr::get($metadata, 'raw'),
                'processing_status' => 'completed',
            ]);

            $user->increment('storage_used_bytes', $sizeBytes);

            // Tự động tạo album theo ngày và địa điểm
            try {
                $this->autoAlbums->createOrUpdateAutoAlbums($user, $photo);
            } catch (\Throwable $e) {
                logger()->warning('auto-album-creation-failed', [
                    'photo_id' => $photo->id,
                    'message' => $e->getMessage(),
                ]);
            }

            return $photo;
        });
    }

    public function reprocess(Photo $photo, bool $force = false): Photo
    {
        $photo->loadMissing('user');
        $disk = Storage::disk('photos');

        if (! $photo->storage_path || ! $disk->exists($photo->storage_path)) {
            throw new UnexpectedValueException('Không tìm thấy tệp gốc của ảnh để tái xử lý.');
        }

        if ($photo->media_type === 'video') {
            $photo->update([
                'processing_status' => 'completed',
                'processing_error' => null,
            ]);

            return $photo;
        }

        $fullPath = $disk->path($photo->storage_path);
        $uploadedFile = new UploadedFile(
            $fullPath,
            $photo->original_filename ?? basename($photo->storage_path),
            $photo->mime_type ?? null,
            null,
            true
        );

        $metadata = $this->extractMetadata($uploadedFile, $this->detectMediaType($uploadedFile));

        try {
            $image = $this->images->read($fullPath);
            $width = $image->width();
            $height = $image->height();

            $baseDirectory = $this->inferBaseDirectory($photo->storage_path);
            $uuid = $photo->uuid ?? (string) Str::uuid();

            $optimizedPath = $photo->optimized_path;
            $thumbnailPath = $photo->thumbnail_path;

            if ($force || ! $optimizedPath || ! $disk->exists($optimizedPath)) {
                $optimizedPath = "$baseDirectory/{$uuid}-optimized.jpg";
                if ($optimizedBinary = $this->createOptimizedImage($image)) {
                    $disk->put($optimizedPath, $optimizedBinary);
                } else {
                    $optimizedPath = null;
                }
            }

            if ($force || ! $thumbnailPath || ! $disk->exists($thumbnailPath)) {
                $thumbnailPath = "$baseDirectory/{$uuid}-thumb.jpg";
                if ($thumbnailBinary = $this->createThumbnail($image)) {
                    $disk->put($thumbnailPath, $thumbnailBinary);
                } else {
                    $thumbnailPath = null;
                }
            }

            $newSizeBytes = $this->calculateSizeBytes($photo->storage_path, $optimizedPath, $thumbnailPath);
            $delta = $newSizeBytes - (int) $photo->size_bytes;

            $photo->fill([
                'optimized_path' => $optimizedPath,
                'thumbnail_path' => $thumbnailPath,
                'width' => $width,
                'height' => $height,
                'size_bytes' => $newSizeBytes,
                'captured_at' => Arr::get($metadata, 'captured_at') ?? $photo->captured_at,
                'camera_make' => Arr::get($metadata, 'camera_make') ?? $photo->camera_make,
                'camera_model' => Arr::get($metadata, 'camera_model') ?? $photo->camera_model,
                'latitude' => Arr::get($metadata, 'latitude') ?? $photo->latitude,
                'longitude' => Arr::get($metadata, 'longitude') ?? $photo->longitude,
                'location_name' => Arr::get($metadata, 'location') ?? $photo->location_name,
                'metadata' => ! empty(Arr::get($metadata, 'raw')) ? Arr::get($metadata, 'raw') : $photo->metadata,
                'checksum' => Arr::get($metadata, 'checksum') ?? $photo->checksum,
                'processing_status' => 'completed',
                'processing_error' => null,
            ]);

            $photo->save();

            if ($delta !== 0 && $photo->relationLoaded('user') && $photo->user) {
                if ($delta > 0) {
                    $photo->user->increment('storage_used_bytes', $delta);
                } else {
                    $photo->user->decrement('storage_used_bytes', min(abs($delta), $photo->user->storage_used_bytes));
                }
            }

            return $photo;
        } catch (\Throwable $e) {
            $photo->update([
                'processing_status' => 'failed',
                'processing_error' => $e->getMessage(),
            ]);

            logger()->error('photo-reprocess-failed', [
                'photo_id' => $photo->id,
                'message' => $e->getMessage(),
                'exception' => $e,
            ]);

            throw $e;
        }
    }

    protected function detectMediaType(UploadedFile $file): string
    {
        $mime = $file->getMimeType();

        if (str_contains($mime, 'gif')) {
            return 'gif';
        }

        if (str_starts_with($mime, 'image/')) {
            return 'photo';
        }

        if (str_starts_with($mime, 'video/')) {
            return 'video';
        }

        return 'photo';
    }

    protected function createOptimizedImage(ImageInterface $image): ?string
    {
        try {
            $clone = clone $image;

            return $clone->scaleDown(2048, 2048)->toJpeg(quality: 82)->toString();
        } catch (\Throwable $e) {
            logger()->warning('photo-optimize-failed', [
                'message' => $e->getMessage(),
                'exception' => $e,
            ]);

            return null;
        }
    }

    protected function createThumbnail(ImageInterface $image): ?string
    {
        try {
            $clone = clone $image;

            return $clone->cover(512, 512)->toJpeg(quality: 75)->toString();
        } catch (\Throwable $e) {
            logger()->warning('photo-thumbnail-failed', [
                'message' => $e->getMessage(),
                'exception' => $e,
            ]);

            return null;
        }
    }

    protected function extractMetadata(UploadedFile $file, string $mediaType): array
    {
        $metadata = [
            'captured_at' => null,
            'camera_make' => null,
            'camera_model' => null,
            'latitude' => null,
            'longitude' => null,
            'location' => null,
            'duration' => null,
            'checksum' => hash_file('sha256', $file->getRealPath()),
            'raw' => [],
        ];

        if ($mediaType === 'photo' || $mediaType === 'gif') {
            $exif = [];

            if (function_exists('exif_read_data')) {
                try {
                    $exif = @exif_read_data($file->getRealPath(), null, true) ?: [];
                } catch (\Throwable $exception) {
                    report($exception);
                    $exif = [];
                }
            } else {
                logger()->warning('exif-extension-missing', ['file' => $file->getClientOriginalName()]);
            }

            $metadata['raw'] = $exif;

            if (! empty($exif['IFD0']['Make'])) {
                $metadata['camera_make'] = trim((string) $exif['IFD0']['Make']);
            }
            if (! empty($exif['IFD0']['Model'])) {
                $metadata['camera_model'] = trim((string) $exif['IFD0']['Model']);
            }
            if (! empty($exif['EXIF']['DateTimeOriginal'])) {
                $metadata['captured_at'] = $this->parseExifDate($exif['EXIF']['DateTimeOriginal']);
            }

            if (! empty($exif['GPS'])) {
                [$lat, $latRef] = [$exif['GPS']['GPSLatitude'] ?? null, $exif['GPS']['GPSLatitudeRef'] ?? null];
                [$lng, $lngRef] = [$exif['GPS']['GPSLongitude'] ?? null, $exif['GPS']['GPSLongitudeRef'] ?? null];
                if ($lat && $lng && $latRef && $lngRef) {
                    $metadata['latitude'] = $this->gpsToDecimal($lat, $latRef);
                    $metadata['longitude'] = $this->gpsToDecimal($lng, $lngRef);
                }
            }
        }

        return $metadata;
    }

    protected function parseExifDate(string $value): ?Carbon
    {
        try {
            return Carbon::createFromFormat('Y:m:d H:i:s', $value) ?: null;
        } catch (\Throwable $e) {
            return null;
        }
    }

    protected function gpsToDecimal(array $coordinate, string $hemisphere): float
    {
        $degrees = $this->fractionToFloat($coordinate[0] ?? '0/1');
        $minutes = $this->fractionToFloat($coordinate[1] ?? '0/1');
        $seconds = $this->fractionToFloat($coordinate[2] ?? '0/1');

        $decimal = $degrees + $minutes / 60 + $seconds / 3600;

        if (in_array(strtoupper($hemisphere), ['S', 'W'], true)) {
            $decimal *= -1;
        }

        return round($decimal, 7);
    }

    protected function fractionToFloat(string $value): float
    {
        if (str_contains($value, '/')) {
            [$numerator, $denominator] = array_map('floatval', explode('/', $value));
            if ($denominator != 0.0) {
                return $numerator / $denominator;
            }
        }

        return (float) $value;
    }

    protected function cleanupOnFailure(?string $original, ?string $optimized, ?string $thumb): void
    {
        foreach ([$original, $optimized, $thumb] as $path) {
            if ($path) {
                Storage::disk('photos')->delete($path);
            }
        }
    }

    protected function calculateSizeBytes(?string ...$paths): int
    {
        $total = 0;

        foreach ($paths as $path) {
            if (! $path) {
                continue;
            }

            $size = Storage::disk('photos')->size($path);
            if ($size !== false && $size !== null) {
                $total += (int) $size;
            }
        }

        return $total;
    }

    protected function inferBaseDirectory(string $storagePath): string
    {
        $directory = trim(dirname($storagePath), '.');

        return $directory === '' ? now()->format('Y/m/d') : $directory;
    }
}
