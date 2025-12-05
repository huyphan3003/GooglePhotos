<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class PhotoResource extends JsonResource
{
    /**
     * Transform the resource into an array.
     *
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'uuid' => $this->uuid,
            'title' => $this->title,
            'description' => $this->description,
            'capturedAt' => optional($this->captured_at)->toIso8601String(),
            'createdAt' => $this->created_at?->toIso8601String(),
            'thumbnailUrl' => $this->thumbnail_url,
            'optimizedUrl' => $this->optimized_url,
            'originalUrl' => $this->file_url,
            'location' => $this->location_name,
            'latitude' => $this->latitude,
            'longitude' => $this->longitude,
            'mediaType' => $this->media_type,
            'durationSeconds' => $this->duration_seconds,
            'isFavorite' => (bool) $this->is_favorite,
            'isShared' => ($this->shares_count ?? 0) > 0,
            'sharedWithCount' => $this->shares_count ?? 0,
            'tags' => $this->metadata['tags'] ?? [],
            'dominantColor' => $this->metadata['color'] ?? null,
            'width' => $this->width,
            'height' => $this->height,
        ];
    }
}
