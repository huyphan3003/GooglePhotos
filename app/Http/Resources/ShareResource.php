<?php

namespace App\Http\Resources;

use App\Models\Album;
use App\Models\Photo;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class ShareResource extends JsonResource
{
    /**
     * Transform the resource into an array.
     *
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        $shareable = $this->shareable;
        $type = $this->resolveType($shareable);

        return [
            'uuid' => $this->uuid,
            'title' => $this->resolveTitle($shareable, $type),
            'previewUrl' => $this->resolvePreviewUrl($shareable, $type),
            'type' => $type,
            'access' => $this->determineAccess(),
            'expiresAt' => optional($this->expires_at)->toIso8601String(),
            'totalItems' => $this->resolveItemCount($shareable, $type),
            'lastActivity' => $this->updated_at?->toIso8601String(),
            'shareUrl' => $this->token ? url("/share/{$this->token}") : null,
            'owner' => [
                'id' => $this->owner?->id,
                'name' => $this->owner?->name,
                'avatar' => $this->owner?->avatar_url,
            ],
            'permissions' => [
                'canDownload' => (bool) data_get($this->permissions, 'canDownload', true),
            ],
        ];
    }

    protected function resolveType($shareable): string
    {
        return match (true) {
            $shareable instanceof Album => 'album',
            $shareable instanceof Photo => 'photo',
            default => 'unknown',
        };
    }

    protected function resolveTitle($shareable, string $type): string
    {
        return match ($type) {
            'album' => $shareable?->title ?? 'Album đã xoá',
            'photo' => $shareable?->title ?? 'Ảnh đã xoá',
            default => 'Nội dung không xác định',
        };
    }

    protected function resolvePreviewUrl($shareable, string $type): ?string
    {
        return match ($type) {
            'album' => $shareable?->coverPhoto?->thumbnail_url ?? $shareable?->photos?->first()?->thumbnail_url,
            'photo' => $shareable?->thumbnail_url,
            default => null,
        };
    }

    protected function resolveItemCount($shareable, string $type): int
    {
        return match ($type) {
            'album' => $shareable?->photos_count ?? $shareable?->photos?->count() ?? 0,
            'photo' => 1,
            default => 0,
        };
    }

    protected function determineAccess(): string
    {
        $permissions = $this->permissions ?? [];

        return data_get($permissions, 'canEdit') ? 'editor' : 'viewer';
    }
}

