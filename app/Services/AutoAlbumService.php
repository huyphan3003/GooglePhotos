<?php

namespace App\Services;

use App\Models\Album;
use App\Models\Photo;
use App\Models\User;
use Carbon\Carbon;
use Illuminate\Support\Facades\DB;

class AutoAlbumService
{
    public function createOrUpdateAutoAlbums(User $user, Photo $photo): void
    {
        // Auto album theo ngày
        $this->createOrUpdateDateAlbum($user, $photo);

        // Auto album theo địa điểm
        if ($photo->location_name) {
            $this->createOrUpdateLocationAlbum($user, $photo);
        }
    }

    protected function createOrUpdateDateAlbum(User $user, Photo $photo): void
    {
        $date = $photo->captured_at ?? $photo->created_at;
        if (! $date) {
            return;
        }

        $dateStr = $date->format('Y-m-d');
        $title = $date->translatedFormat('l, d F Y');

        $album = Album::where('user_id', $user->id)
            ->where('is_auto', true)
            ->where('title', $title)
            ->first();

        if (! $album) {
            $album = Album::create([
                'user_id' => $user->id,
                'is_auto' => true,
                'title' => $title,
                'description' => "Album tự động cho ngày {$dateStr}",
                'auto_rules' => [
                    'type' => 'date',
                    'date' => $dateStr,
                ],
                'visibility' => 'private',
                'generated_at' => now(),
            ]);
        }

        // Thêm ảnh vào album nếu chưa có
        if (! $album->photos()->where('photos.id', $photo->id)->exists()) {
            $position = $album->photos()->max('position') ?? 0;
            $album->photos()->attach($photo->id, [
                'position' => $position + 1,
                'added_by' => $user->id,
                'added_at' => now(),
            ]);

            // Cập nhật cover photo nếu chưa có
            if (! $album->cover_photo_id) {
                $album->cover_photo_id = $photo->id;
                $album->save();
            }
        }
    }

    protected function createOrUpdateLocationAlbum(User $user, Photo $photo): void
    {
        $location = $photo->location_name;
        if (! $location) {
            return;
        }

        $album = Album::where('user_id', $user->id)
            ->where('is_auto', true)
            ->where('title', $location)
            ->first();

        if (! $album) {
            $album = Album::create([
                'user_id' => $user->id,
                'is_auto' => true,
                'title' => $location,
                'description' => "Album tự động cho địa điểm {$location}",
                'auto_rules' => [
                    'type' => 'location',
                    'location' => $location,
                ],
                'visibility' => 'private',
                'generated_at' => now(),
            ]);
        }

        // Thêm ảnh vào album nếu chưa có
        if (! $album->photos()->where('photos.id', $photo->id)->exists()) {
            $position = $album->photos()->max('position') ?? 0;
            $album->photos()->attach($photo->id, [
                'position' => $position + 1,
                'added_by' => $user->id,
                'added_at' => now(),
            ]);

            // Cập nhật cover photo nếu chưa có
            if (! $album->cover_photo_id) {
                $album->cover_photo_id = $photo->id;
                $album->save();
            }
        }
    }

    public function regenerateAutoAlbums(User $user, string $type = 'all'): int
    {
        $count = 0;

        if ($type === 'all' || $type === 'date') {
            $count += $this->regenerateDateAlbums($user);
        }

        if ($type === 'all' || $type === 'location') {
            $count += $this->regenerateLocationAlbums($user);
        }

        return $count;
    }

    protected function regenerateDateAlbums(User $user): int
    {
        $photos = Photo::where('user_id', $user->id)
            ->whereNull('trashed_at')
            ->get();

        $processed = 0;
        foreach ($photos as $photo) {
            $this->createOrUpdateDateAlbum($user, $photo);
            $processed++;
        }

        return $processed;
    }

    protected function regenerateLocationAlbums(User $user): int
    {
        $photos = Photo::where('user_id', $user->id)
            ->whereNotNull('location_name')
            ->whereNull('trashed_at')
            ->get();

        $processed = 0;
        foreach ($photos as $photo) {
            $this->createOrUpdateLocationAlbum($user, $photo);
            $processed++;
        }

        return $processed;
    }
}

