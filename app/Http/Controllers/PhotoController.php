<?php

namespace App\Http\Controllers;

use App\Http\Requests\StorePhotosRequest;
use App\Models\Photo;
use App\Services\PhotoUploadService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Arr;
use Illuminate\Support\Facades\Redirect;
use Illuminate\Support\Facades\Storage;

class PhotoController extends Controller
{
    public function __construct(private PhotoUploadService $photos)
    {
    }

    public function store(StorePhotosRequest $request): RedirectResponse
    {
        logger()->info('photo-upload-request', ['keys' => array_keys($request->all())]);
        $user = $request->user();

        foreach (Arr::wrap($request->file('files')) as $file) {
            $this->photos->store($user, $file);
        }

        return Redirect::route('photos.index')->with('success', 'Tải ảnh thành công.');
    }

    public function destroy(Request $request, Photo $photo): RedirectResponse
    {
        $this->authorizePhoto($request, $photo);

        if (! $photo->trashed()) {
            $photo->trashed_at = now();
            $photo->save();
            $photo->delete();
        }

        return Redirect::back()->with('success', 'Ảnh đã được chuyển vào thùng rác.');
    }

    public function favorite(Request $request, Photo $photo): RedirectResponse
    {
        $this->authorizePhoto($request, $photo);

        $photo->is_favorite = ! $photo->is_favorite;
        $photo->save();

        return Redirect::back()->with(
            'success',
            $photo->is_favorite ? 'Đã thêm ảnh vào mục yêu thích.' : 'Đã bỏ ảnh khỏi mục yêu thích.',
        );
    }

    public function restore(Request $request, Photo $photo): RedirectResponse
    {
        $this->authorizePhoto($request, $photo);

        if ($photo->trashed()) {
            $photo->restore();
            $photo->trashed_at = null;
            $photo->save();
        }

        return Redirect::back()->with('success', 'Ảnh đã được khôi phục.');
    }

    public function forceDelete(Request $request, Photo $photo): RedirectResponse
    {
        $this->authorizePhoto($request, $photo);

        $this->deletePhysicalFiles($photo);

        $photo->forceDelete();

        $request->user()->decrement('storage_used_bytes', min($photo->size_bytes, $request->user()->storage_used_bytes));

        return Redirect::back()->with('success', 'Ảnh đã được xoá vĩnh viễn.');
    }

    protected function authorizePhoto(Request $request, Photo $photo): void
    {
        abort_unless($photo->user_id === $request->user()->id, 403);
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
