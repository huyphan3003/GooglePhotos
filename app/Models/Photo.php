<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Support\Str;
use Illuminate\Support\Facades\Storage;

class Photo extends Model
{
    use HasFactory;
    use SoftDeletes;

    protected $fillable = [
        'uuid',
        'user_id',
        'title',
        'description',
        'original_filename',
        'storage_path',
        'thumbnail_path',
        'optimized_path',
        'mime_type',
        'media_type',
        'size_bytes',
        'width',
        'height',
        'duration_seconds',
        'captured_at',
        'camera_make',
        'camera_model',
        'latitude',
        'longitude',
        'location_name',
        'is_favorite',
        'is_private',
        'checksum',
        'metadata',
        'processing_status',
        'processing_error',
        'trashed_at',
    ];

    protected $casts = [
        'captured_at' => 'datetime',
        'metadata' => 'array',
        'is_favorite' => 'boolean',
        'is_private' => 'boolean',
        'latitude' => 'float',
        'longitude' => 'float',
        'trashed_at' => 'datetime',
        'size_bytes' => 'integer',
    ];

    protected static function booted(): void
    {
        static::creating(function (Photo $photo): void {
            $photo->uuid ??= (string) Str::uuid();
        });

        // Xóa tất cả Share liên quan khi photo bị xóa
        static::deleting(function (Photo $photo): void {
            // Xóa tất cả Share records liên quan đến photo này
            $photo->shares()->delete();
        });
    }

    public function user()
    {
        return $this->belongsTo(User::class);
    }

    public function albums()
    {
        return $this->belongsToMany(Album::class)->withPivot(['position', 'added_by', 'added_at'])->withTimestamps();
    }

    public function shares()
    {
        return $this->morphMany(Share::class, 'shareable');
    }

    public function scopeVisible($query)
    {
        return $query->whereNull('trashed_at');
    }

    public function getThumbnailUrlAttribute(): ?string
    {
        return cache()->remember(
            "photo.{$this->id}.thumbnail_url",
            now()->addDays(7),
            function () {
                if ($this->thumbnail_path) {
                    return Storage::disk('photos')->url($this->thumbnail_path);
                }

                if ($this->isVideo()) {
                    return 'https://placehold.co/600x400?text=Video';
                }

                return 'https://placehold.co/600x400?text=Photo';
            }
        );
    }

    public function getOptimizedUrlAttribute(): ?string
    {
        if (! $this->optimized_path) {
            return null;
        }

        return cache()->remember(
            "photo.{$this->id}.optimized_url",
            now()->addDays(7),
            fn () => Storage::disk('photos')->url($this->optimized_path)
        );
    }

    public function getFileUrlAttribute(): string
    {
        return $this->storage_path
            ? Storage::disk('photos')->url($this->storage_path)
            : $this->thumbnail_url;
    }

    public function isVideo(): bool
    {
        return $this->media_type === 'video';
    }

    public function isGif(): bool
    {
        return $this->media_type === 'gif';
    }

    public function markTrashed(): void
    {
        $this->trashed_at = now();
        $this->save();
    }

    public function restoreFromTrash(): void
    {
        $this->trashed_at = null;
        $this->restore();
    }
}
