<?php

namespace App\Http\Controllers;

use App\Http\Resources\AlbumResource;
use App\Http\Resources\PhotoResource;
use App\Http\Resources\ShareResource;
use App\Models\Album;
use App\Models\Photo;
use App\Models\Share;
use Illuminate\Database\Eloquent\Relations\MorphTo;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class SharedLibraryController extends Controller
{
    public function index(Request $request): Response
    {
        $user = $request->user();

        $sharedByMe = Share::query()
            ->where('owner_id', $user->id)
            ->with([
                'owner',
                'recipients',
                'shareable' => function (MorphTo $morphTo) {
                    $morphTo->morphWith([
                        Album::class => ['coverPhoto'],
                        Photo::class => [],
                    ])->morphWithCount([
                        Album::class => ['photos'],
                    ]);
                },
            ])
            ->withCount('recipients')
            ->latest('updated_at')
            ->get()
            ->filter(function ($share) {
                // Lọc bỏ các Share có shareable đã bị soft delete hoặc không tồn tại
                // Nếu shareable null, có nghĩa là đã bị xóa (vì khi Album/Photo bị xóa, Share cũng bị xóa)
                return $share->shareable !== null;
            });

        $received = Share::query()
            ->whereHas('recipients', function ($query) use ($user) {
                $query->where('recipient_id', $user->id);
            })
            ->with([
                'owner',
                'shareable' => function (MorphTo $morphTo) {
                    $morphTo->morphWith([
                        Album::class => ['coverPhoto'],
                        Photo::class => [],
                    ])->morphWithCount([
                        Album::class => ['photos'],
                    ]);
                },
            ])
            ->latest('updated_at')
            ->get()
            ->filter(function ($share) {
                // Lọc bỏ các Share có shareable đã bị soft delete hoặc không tồn tại
                // Nếu shareable null, có nghĩa là đã bị xóa (vì khi Album/Photo bị xóa, Share cũng bị xóa)
                return $share->shareable !== null;
            });

        return Inertia::render('Shared/Index', [
            'received' => ShareResource::collection($received)->resolve(),
            'sharedByMe' => ShareResource::collection($sharedByMe)->resolve(),
        ]);
    }

    public function create(Request $request): Response
    {
        $user = $request->user();

        $albums = Album::query()
            ->where('user_id', $user->id)
            ->with(['coverPhoto'])
            ->withCount('photos')
            ->latest('updated_at')
            ->limit(50)
            ->get();

        $photos = Photo::query()
            ->where('user_id', $user->id)
            ->latest('captured_at')
            ->latest()
            ->limit(200)
            ->get();

        return Inertia::render('Shared/CreateLink', [
            'defaults' => [
                'expires_at' => null,
                'password_protect' => false,
            ],
            'albums' => AlbumResource::collection($albums)->resolve(),
            'photos' => PhotoResource::collection($photos)->resolve(),
        ]);
    }
}
