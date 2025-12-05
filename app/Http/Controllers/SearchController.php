<?php

namespace App\Http\Controllers;

use App\Models\Album;
use App\Models\Photo;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class SearchController extends Controller
{
    public function suggestions(Request $request): JsonResponse
    {
        $user = $request->user();
        $query = $request->input('q');
        if (is_string($query)) {
            $query = trim($query);
        } else {
            $query = '';
        }

        if (empty($query) || strlen($query) < 2) {
            return response()->json([]);
        }

        $suggestions = [];

        // Photos suggestions
        $photos = Photo::query()
            ->where('user_id', $user->id)
            ->whereNull('trashed_at')
            ->where(function ($builder) use ($query) {
                $builder
                    ->where('title', 'like', "%{$query}%")
                    ->orWhere('description', 'like', "%{$query}%")
                    ->orWhere('location_name', 'like', "%{$query}%")
                    ->orWhere('original_filename', 'like', "%{$query}%")
                    ->orWhere('camera_make', 'like', "%{$query}%")
                    ->orWhere('camera_model', 'like', "%{$query}%");
            })
            ->limit(3)
            ->get();

        foreach ($photos as $photo) {
            $photo->makeVisible(['thumbnail_path', 'media_type']);
            $thumbnailUrl = $photo->thumbnail_url;
            
            $suggestions[] = [
                'id' => $photo->id,
                'uuid' => $photo->uuid,
                'text' => $photo->title ?: $photo->original_filename,
                'type' => 'photo',
                'thumbnail' => $thumbnailUrl,
            ];
        }

        // Albums suggestions
        $albums = Album::query()
            ->where('user_id', $user->id)
            ->where(function ($builder) use ($query) {
                $builder
                    ->where('title', 'like', "%{$query}%")
                    ->orWhere('description', 'like', "%{$query}%");
            })
            ->with(['coverPhoto' => function ($query) {
                $query->select('id', 'thumbnail_path', 'media_type');
            }])
            ->limit(3)
            ->get();

        foreach ($albums as $album) {
            // Tính toán thumbnail URL trực tiếp
            $thumbnailUrl = null;
            if ($album->coverPhoto && $album->coverPhoto->thumbnail_path) {
                $thumbnailUrl = \Illuminate\Support\Facades\Storage::disk('photos')->url($album->coverPhoto->thumbnail_path);
            } elseif ($album->coverPhoto && $album->coverPhoto->media_type && $album->coverPhoto->media_type !== 'photo') {
                $thumbnailUrl = 'https://placehold.co/600x400?text=Video';
            } else {
                $thumbnailUrl = 'https://placehold.co/600x400?text=Album';
            }
            
            $suggestions[] = [
                'id' => $album->id,
                'uuid' => $album->uuid,
                'text' => $album->title,
                'type' => 'album',
                'thumbnail' => $thumbnailUrl,
            ];
        }

        // Friends suggestions
        $friends = User::where('id', '!=', $user->id)
            ->where(function ($builder) use ($query) {
                $builder->where('name', 'like', "%{$query}%")
                    ->orWhere('username', 'like', "%{$query}%")
                    ->orWhere('email', 'like', "%{$query}%");
            })
            ->limit(3)
            ->get();

        foreach ($friends as $friend) {
            $suggestions[] = [
                'id' => $friend->id,
                'uuid' => null,
                'text' => $friend->name,
                'type' => 'friend',
                'avatar' => $friend->avatar_url,
                'subtext' => $friend->username,
            ];
        }

        return response()->json($suggestions);
    }
}

