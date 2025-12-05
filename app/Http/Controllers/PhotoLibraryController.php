<?php

namespace App\Http\Controllers;

use App\Http\Resources\PhotoResource;
use App\Models\Photo;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;

class PhotoLibraryController extends Controller
{
    public function index(Request $request): Response
    {
        $user = $request->user();

        $baseQuery = Photo::query()
            ->where('user_id', $user->id)
            ->whereNull('trashed_at');

        $stats = [
            'total' => (clone $baseQuery)->count(),
            'favorites' => (clone $baseQuery)->where('is_favorite', true)->count(),
            'videos' => (clone $baseQuery)->where('media_type', '!=', 'photo')->count(),
            'thisMonth' => (clone $baseQuery)
                ->where('created_at', '>=', now()->startOfMonth())
                ->count(),
        ];

        $recentCount = (clone $baseQuery)
            ->where('created_at', '>=', now()->subDays(30))
            ->count();

        $locationCount = (clone $baseQuery)
            ->whereNotNull('location_name')
            ->distinct('location_name')
            ->count('location_name');

        $smartCollections = [
            [
                'key' => 'favorites',
                'name' => 'Ảnh yêu thích',
                'description' => 'Tất cả ảnh được bạn đánh dấu yêu thích.',
                'count' => $stats['favorites'],
                'href' => route('photos.index', ['filter' => 'favorites']),
                'accentColor' => 'rgba(236,72,153,0.6)',
                'icon' => 'favorites',
            ],
            [
                'key' => 'recent',
                'name' => 'Hoạt động gần đây',
                'description' => 'Ảnh vừa được tải lên hoặc chỉnh sửa trong 30 ngày.',
                'count' => $recentCount,
                'href' => route('photos.index', ['filter' => 'recent']),
                'accentColor' => 'rgba(59,130,246,0.6)',
                'icon' => 'recent',
            ],
            [
                'key' => 'videos',
                'name' => 'Video & GIF',
                'description' => 'Toàn bộ video và GIF trong thư viện.',
                'count' => $stats['videos'],
                'href' => route('photos.index', ['filter' => 'videos']),
                'accentColor' => 'rgba(16,185,129,0.6)',
                'icon' => 'videos',
            ],
            [
                'key' => 'places',
                'name' => 'Địa điểm nổi bật',
                'description' => 'Các địa điểm có trong metadata ảnh.',
                'count' => $locationCount,
                'href' => route('photos.index', ['filter' => 'places']),
                'accentColor' => 'rgba(249,115,22,0.6)',
                'icon' => 'places',
            ],
        ];

        $query = (clone $baseQuery)->withCount('shares');

        $search = $request->input('q');
        if (is_string($search)) {
            $search = trim($search);
        } else {
            $search = '';
        }
        
        if (!empty($search)) {
            $query->where(function ($builder) use ($search) {
                $builder
                    ->where('title', 'like', "%{$search}%")
                    ->orWhere('description', 'like', "%{$search}%")
                    ->orWhere('location_name', 'like', "%{$search}%")
                    ->orWhere('original_filename', 'like', "%{$search}%")
                    ->orWhere('camera_make', 'like', "%{$search}%")
                    ->orWhere('camera_model', 'like', "%{$search}%");
            });
        }

        $filter = $request->string('filter')->trim()->toString();
        switch ($filter) {
            case 'favorites':
                $query->where('is_favorite', true);
                break;
            case 'videos':
                $query->where('media_type', '!=', 'photo');
                break;
            case 'recent':
                $query->where('created_at', '>=', now()->subDays(30));
                break;
            case 'places':
                $query->whereNotNull('location_name');
                break;
        }

        $sort = $request->string('sort', 'newest')->toString();
        $direction = $sort === 'oldest' ? 'asc' : 'desc';
        $perPage = min((int) $request->integer('per_page', 50), 100);
        $cursor = $request->string('cursor')->toString();

        if ($cursor) {
            try {
                $cursorDate = Carbon::parse($cursor);
                if ($direction === 'desc') {
                    $query->where(function ($q) use ($cursorDate) {
                        $q->where('captured_at', '<', $cursorDate)
                            ->orWhere(function ($q2) use ($cursorDate) {
                                $q2->whereNull('captured_at')
                                    ->where('created_at', '<', $cursorDate);
                            });
                    });
                } else {
                    $query->where(function ($q) use ($cursorDate) {
                        $q->where('captured_at', '>', $cursorDate)
                            ->orWhere(function ($q2) use ($cursorDate) {
                                $q2->whereNull('captured_at')
                                    ->where('created_at', '>', $cursorDate);
                            });
                    });
                }
            } catch (\Exception $e) {
                // Invalid cursor, ignore
            }
        }

        $photos = $query
            ->orderBy('captured_at', $direction)
            ->orderBy('created_at', $direction)
            ->orderBy('id', $direction)
            ->limit($perPage + 1)
            ->get();

        $hasMore = $photos->count() > $perPage;
        if ($hasMore) {
            $photos = $photos->take($perPage);
        }

        $nextCursor = $hasMore && $photos->isNotEmpty()
            ? ($photos->last()->captured_at ?? $photos->last()->created_at)?->toIso8601String()
            : null;

        $grouped = $photos
            ->groupBy(function (Photo $photo) {
                $date = $photo->captured_at ?? $photo->created_at;

                return optional($date)->format('Y-m-d') ?? now()->format('Y-m-d');
            })
            ->map(function ($items, string $date) {
                $carbon = Carbon::parse($date);
                $first = $items->first();

                return [
                    'date' => $date,
                    'formattedDate' => Str::title($carbon->translatedFormat('l, d F Y')),
                    'location' => $first?->location_name,
                    'items' => PhotoResource::collection($items)->resolve(),
                    'total' => $items->count(),
                ];
            })
            ->values();

        $suggestions = (clone $baseQuery)
            ->whereNotNull('location_name')
            ->select('location_name')
            ->distinct()
            ->limit(5)
            ->pluck('location_name')
            ->filter()
            ->values()
            ->toArray();

        return Inertia::render('Photos/Index', [
            'groups' => $grouped,
            'smartCollections' => $smartCollections,
            'stats' => $stats,
            'filters' => [
                'query' => !empty($search) ? $search : null,
                'sort' => $sort,
                'view' => $request->string('view', 'grid')->toString(),
                'quickFilter' => $filter ?: null,
            ],
            'suggestions' => $suggestions,
            'pagination' => [
                'hasMore' => $hasMore,
                'nextCursor' => $nextCursor,
            ],
        ]);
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
            ->limit(5)
            ->get();

        $suggestions = $photos->map(function ($photo) {
            // Sử dụng accessor thumbnail_url để đảm bảo tính toán đúng
            // Đảm bảo model có đầy đủ attributes để accessor hoạt động
            $photo->makeVisible(['thumbnail_path', 'media_type']);
            $thumbnailUrl = $photo->thumbnail_url;
            
            return [
                'id' => $photo->id,
                'uuid' => $photo->uuid,
                'text' => $photo->title ?: $photo->original_filename,
                'type' => 'photo',
                'thumbnail' => $thumbnailUrl,
            ];
        });

        return response()->json($suggestions->toArray());
    }

    public function favorites(Request $request): Response
    {
        $user = $request->user();
        $photos = Photo::query()
            ->where('user_id', $user->id)
            ->where('is_favorite', true)
            ->withCount('shares')
            ->latest('captured_at')
            ->latest()
            ->limit(200)
            ->get();

        $grouped = $photos
            ->groupBy(fn (Photo $photo) => optional($photo->captured_at ?? $photo->created_at)->format('Y-m-d'))
            ->map(function ($items, string $date) {
                $carbon = Carbon::parse($date);
                return [
                    'date' => $date,
                    'formattedDate' => Str::title($carbon->translatedFormat('l, d F Y')),
                    'items' => PhotoResource::collection($items)->resolve(),
                ];
            })
            ->values();

        return Inertia::render('Photos/Index', [
            'groups' => $grouped,
            'smartCollections' => [],
            'stats' => [
                'total' => $photos->count(),
                'favorites' => $photos->count(),
                'videos' => $photos->where('media_type', '!=', 'photo')->count(),
                'thisMonth' => $photos->filter(
                    fn (Photo $photo) => $photo->created_at?->isCurrentMonth(),
                )->count(),
            ],
            'filters' => [
                'query' => $request->string('q')->toString(),
                'sort' => $request->string('sort', 'newest')->toString(),
                'view' => 'grid',
                'quickFilter' => 'favorites',
            ],
            'suggestions' => [],
        ]);
    }
}
