<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreAlbumRequest;
use App\Http\Requests\UpdateAlbumRequest;
use App\Http\Resources\AlbumResource;
use App\Http\Resources\FriendResource;
use App\Http\Resources\PhotoResource;
use App\Models\Album;
use App\Models\Friendship;
use App\Models\Photo;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Redirect;
use Inertia\Inertia;
use Inertia\Response;

class AlbumController extends Controller
{
    public function index(Request $request): Response
    {
        $user = $request->user();
        $search = $request->input('q');
        if (is_string($search)) {
            $search = trim($search);
        } else {
            $search = '';
        }

        $albumsQuery = Album::query()
            ->where('user_id', $user->id)
            ->where('is_auto', false);

        $autoAlbumsQuery = Album::query()
            ->where('user_id', $user->id)
            ->where('is_auto', true);

        if (!empty($search)) {
            $albumsQuery->where(function ($builder) use ($search) {
                $builder
                    ->where('title', 'like', "%{$search}%")
                    ->orWhere('description', 'like', "%{$search}%");
            });

            $autoAlbumsQuery->where(function ($builder) use ($search) {
                $builder
                    ->where('title', 'like', "%{$search}%")
                    ->orWhere('description', 'like', "%{$search}%");
            });
        }

        $albums = $albumsQuery
            ->with(['coverPhoto'])
            ->withCount(['photos', 'shares'])
            ->latest('updated_at')
            ->get();

        $autoAlbums = $autoAlbumsQuery
            ->with(['coverPhoto'])
            ->withCount(['photos', 'shares'])
            ->latest('generated_at')
            ->get();

        // Lấy danh sách bạn bè để chia sẻ
        $friends = $this->getAcceptedFriends($user);

        return Inertia::render('Albums/Index', [
            'albums' => AlbumResource::collection($albums)->resolve(),
            'autoAlbums' => AlbumResource::collection($autoAlbums)->resolve(),
            'recommended' => [],
            'searchQuery' => $search,
            'friends' => FriendResource::collection($friends)->resolve(),
        ]);
    }

    public function create(Request $request): Response
    {
        $user = $request->user();

        $photos = Photo::query()
            ->where('user_id', $user->id)
            ->latest('captured_at')
            ->latest()
            ->limit(200)
            ->get();

        return Inertia::render('Albums/Create', [
            'photos' => PhotoResource::collection($photos)->resolve(),
            'defaults' => [
                'visibility' => 'private',
            ],
        ]);
    }

    public function store(StoreAlbumRequest $request): RedirectResponse
    {
        $user = $request->user();
        $data = $request->validated();

        $album = DB::transaction(function () use ($user, $data) {
            $album = $user->albums()->create([
                'title' => $data['title'],
                'description' => $data['description'] ?? null,
                'visibility' => $data['visibility'],
            ]);

            $photoIds = collect($data['photoIds'] ?? [])
                ->filter()
                ->unique()
                ->values();

            if ($photoIds->isNotEmpty()) {
                $timestamp = now();

                $album->photos()->attach(
                    $photoIds->mapWithKeys(
                        fn (int $photoId, int $index) => [
                            $photoId => [
                                'position' => $index + 1,
                                'added_by' => $user->id,
                                'added_at' => $timestamp,
                            ],
                        ],
                    )->toArray()
                );

                $album->cover_photo_id = $photoIds->first();
                $album->save();
            }

            return $album;
        });

        return Redirect::route('albums.show', $album)
            ->with('success', 'Đã tạo album mới thành công.');
    }

    public function show(Request $request, Album $album): Response
    {
        abort_unless($album->user_id === $request->user()->id, 403);

        $album->loadMissing(['coverPhoto']);
        $album->loadCount(['photos', 'shares']);
        $album->load([
            'photos' => function ($query) {
                $query->withCount('shares');
            },
        ]);

        // Lấy danh sách bạn bè để chia sẻ
        $user = $request->user();
        $friends = $this->getAcceptedFriends($user);

        return Inertia::render('Albums/Show', [
            'album' => AlbumResource::make($album)->resolve(),
            'photos' => PhotoResource::collection($album->photos)->resolve(),
            'metrics' => [
                'total' => $album->photos_count,
                'sharedCount' => $album->shares_count,
            ],
            'friends' => FriendResource::collection($friends)->resolve(),
        ]);
    }

    protected function getAcceptedFriends(User $user): \Illuminate\Database\Eloquent\Collection
    {
        $friendIds = Friendship::where('user_id', $user->id)
            ->where('status', 'accepted')
            ->pluck('friend_id')
            ->toArray();

        $friendIdsFromOther = Friendship::where('friend_id', $user->id)
            ->where('status', 'accepted')
            ->pluck('user_id')
            ->toArray();

        $allFriendIds = array_unique(array_merge($friendIds, $friendIdsFromOther));

        return User::whereIn('id', $allFriendIds)->get();
    }

    public function suggestions(Request $request): \Illuminate\Http\JsonResponse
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

        $albums = Album::query()
            ->where('user_id', $user->id)
            ->where(function ($builder) use ($query) {
                $builder
                    ->where('title', 'like', "%{$query}%")
                    ->orWhere('description', 'like', "%{$query}%");
            })
            ->with(['coverPhoto' => function ($query) {
                $query->select('id', 'thumbnail_path', 'media_type', 'storage_path');
            }])
            ->limit(5)
            ->get();

        $suggestions = $albums->map(function ($album) {
            // Sử dụng accessor thumbnail_url của Photo model
            $thumbnailUrl = null;
            if ($album->coverPhoto) {
                // Đảm bảo các thuộc tính cần thiết được visible để accessor hoạt động
                $album->coverPhoto->makeVisible(['thumbnail_path', 'media_type', 'storage_path']);
                // Sử dụng accessor thumbnail_url thay vì tính toán trực tiếp
                $thumbnailUrl = $album->coverPhoto->thumbnail_url;
            }
            
            // Fallback nếu không có cover photo hoặc thumbnail_url
            if (!$thumbnailUrl) {
                $thumbnailUrl = 'https://placehold.co/600x400?text=Album';
            }
            
            return [
                'id' => $album->id,
                'uuid' => $album->uuid,
                'text' => $album->title,
                'type' => 'album',
                'thumbnail' => $thumbnailUrl,
                'subtext' => $album->description ? \Illuminate\Support\Str::limit($album->description, 50) : null,
            ];
        });

        return response()->json($suggestions->toArray());
    }

    public function update(UpdateAlbumRequest $request, Album $album): RedirectResponse
    {
        abort_unless($album->user_id === $request->user()->id, 403);
        abort_if($album->is_auto, 403, 'Không thể chỉnh sửa album tự động.');

        $data = $request->validated();

        $album->update([
            'title' => $data['title'],
            'description' => $data['description'] ?? null,
            'visibility' => $data['visibility'],
        ]);

        return Redirect::route('albums.show', $album)
            ->with('success', 'Đã cập nhật album thành công.');
    }

    public function destroy(Request $request, Album $album): RedirectResponse
    {
        abort_unless($album->user_id === $request->user()->id, 403);
        abort_if($album->is_auto, 403, 'Không thể xóa album tự động.');

        $album->delete();

        return Redirect::route('albums.index')
            ->with('success', 'Đã xóa album thành công.');
    }
}
