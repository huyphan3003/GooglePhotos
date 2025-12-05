<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class AlbumResource extends JsonResource
{
    /**
     * Transform the resource into an array.
     *
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'uuid' => $this->uuid,
            'title' => $this->title,
            'description' => $this->description,
            'coverUrl' => $this->whenLoaded(
                'coverPhoto',
                fn () => $this->coverPhoto?->thumbnail_url,
            ),
            'itemCount' => $this->photos_count
                ?? ($this->relationLoaded('photos') ? $this->photos->count() : 0),
            'lastUpdated' => $this->updated_at?->toIso8601String(),
            'visibility' => $this->visibility,
            'collaborators' => $this->shares_count ?? 0,
            'accentColor' => null,
        ];
    }
}
