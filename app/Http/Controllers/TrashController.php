<?php

namespace App\Http\Controllers;

use App\Models\Photo;
use Carbon\Carbon;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Redirect;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;
use Inertia\Response;

class TrashController extends Controller
{
    public function index(Request $request): Response
    {
        $user = $request->user();

        $trashed = Photo::onlyTrashed()
            ->where('user_id', $user->id)
            ->orderByDesc('trashed_at')
            ->get();

        $grouped = $trashed
            ->groupBy(fn (Photo $photo) => optional($photo->trashed_at)->format('Y-m-d') ?? $photo->deleted_at?->format('Y-m-d') ?? now()->format('Y-m-d'))
            ->map(function ($items, string $date) {
                return [
                    'day' => $date,
                    'formattedDate' => optional($items->first()->trashed_at ?? now())->translatedFormat('l, d F Y'),
                    'total' => $items->count(),
                    'items' => $items->map(function (Photo $photo) {
                        return [
                            'id' => $photo->id,
                            'uuid' => $photo->uuid,
                            'title' => $photo->title,
                            'capturedAt' => optional($photo->captured_at)->toIso8601String(),
                            'createdAt' => $photo->created_at?->toIso8601String(),
                            'thumbnailUrl' => $photo->thumbnail_url,
                            'mediaType' => $photo->media_type,
                            'isFavorite' => (bool) $photo->is_favorite,
                            'isShared' => false,
                        ];
                    })->toArray(),
                ];
            })
            ->values()
            ->toArray();

        return Inertia::render('Trash/Index', [
            'items' => $grouped,
            'retentionDays' => config('media.trash_retention_days'),
        ]);
    }

    public function restore(Request $request): RedirectResponse
    {
        $scope = $request->string('scope')->toString() ?: 'all';
        $user = $request->user();

        $photosQuery = Photo::onlyTrashed()->where('user_id', $user->id);

        if ($scope !== 'all') {
            try {
                $date = Carbon::createFromFormat('Y-m-d', $scope);
                $photosQuery->whereDate('trashed_at', $date->toDateString());
            } catch (\Throwable $e) {
                return Redirect::back()->with('error', 'Ngày không hợp lệ.');
            }
        }

        $photos = $photosQuery->get();

        if ($photos->isEmpty()) {
            return Redirect::back()->with('error', 'Không có mục nào để khôi phục.');
        }

        DB::transaction(function () use ($photos): void {
            $photos->each(function (Photo $photo): void {
                $photo->restore();
                $photo->trashed_at = null;
                $photo->save();
            });
        });

        return Redirect::route('trash.index')->with('success', 'Đã khôi phục các mục đã chọn.');
    }

    public function destroy(Request $request): RedirectResponse
    {
        $scope = $request->string('scope')->toString() ?: 'all';
        $user = $request->user();

        $photosQuery = Photo::onlyTrashed()->where('user_id', $user->id);

        if ($scope !== 'all') {
            try {
                $date = Carbon::createFromFormat('Y-m-d', $scope);
                $photosQuery->whereDate('trashed_at', $date->toDateString());
            } catch (\Throwable $e) {
                return Redirect::back()->with('error', 'Ngày không hợp lệ.');
            }
        }

        $photos = $photosQuery->get();

        if ($photos->isEmpty()) {
            return Redirect::back()->with('error', 'Không có mục nào để xoá.');
        }

        DB::transaction(function () use ($photos, $user): void {
            $freedBytes = 0;

            $photos->each(function (Photo $photo) use (&$freedBytes): void {
                $freedBytes += (int) $photo->size_bytes;
                $this->deletePhysicalFiles($photo);
                $photo->forceDelete();
            });

            if ($freedBytes > 0) {
                $user->decrement('storage_used_bytes', min($freedBytes, $user->storage_used_bytes));
            }
        });

        return Redirect::route('trash.index')->with('success', 'Đã xoá vĩnh viễn các mục đã chọn.');
    }

    protected function deletePhysicalFiles(Photo $photo): void
    {
        Storage::disk('photos')->delete(array_filter([
            $photo->storage_path,
            $photo->optimized_path,
            $photo->thumbnail_path,
        ]));
    }
}
