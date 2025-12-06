<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\Api\StorePhotoRequest;
use App\Http\Requests\Api\UpdatePhotoRequest;
use App\Http\Resources\PhotoResource;
use App\Models\Photo;
use App\Services\PhotoUploadService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Arr;
use Illuminate\Support\Facades\Storage;

class PhotoApiController extends Controller
{
    public function __construct(private PhotoUploadService $photoService)
    {
    }

    /**
     * List user's photos
     * GET /api/photos
     */
    public function index(Request $request): JsonResponse
    {
        try {
            $user = $request->user();
            $perPage = $request->query('per_page', 50);
            $page = $request->query('page', 1);

            $photos = Photo::where('user_id', $user->id)
                ->visible()
                ->orderByDesc('created_at')
                ->paginate($perPage, ['*'], 'page', $page);

            return response()->json([
                'success' => true,
                'data' => PhotoResource::collection($photos->items()),
                'pagination' => [
                    'total' => $photos->total(),
                    'per_page' => $photos->perPage(),
                    'current_page' => $photos->currentPage(),
                    'last_page' => $photos->lastPage(),
                    'from' => $photos->firstItem(),
                    'to' => $photos->lastItem(),
                ],
            ]);
        } catch (\Throwable $e) {
            logger()->error('photo-list-api-error', [
                'message' => $e->getMessage(),
                'exception' => $e,
            ]);

            return response()->json([
                'success' => false,
                'message' => 'Lỗi tải danh sách ảnh: ' . $e->getMessage(),
            ], 500);
        }
    }

    /**
     * Upload photos via API
     * POST /api/photos
     */
    public function store(StorePhotoRequest $request): JsonResponse
    {
        try {
            $user = $request->user();
            $uploadedPhotos = [];

            foreach (Arr::wrap($request->file('files')) as $file) {
                $photo = $this->photoService->store($user, $file);
                $uploadedPhotos[] = new PhotoResource($photo);
            }

            return response()->json([
                'success' => true,
                'message' => 'Tải ảnh thành công.',
                'data' => $uploadedPhotos,
            ], 201);
        } catch (\Illuminate\Validation\ValidationException $e) {
            return response()->json([
                'success' => false,
                'message' => $e->getMessage(),
                'errors' => $e->errors(),
            ], 422);
        } catch (\Throwable $e) {
            logger()->error('photo-upload-api-error', [
                'message' => $e->getMessage(),
                'exception' => $e,
            ]);

            return response()->json([
                'success' => false,
                'message' => 'Lỗi tải ảnh: ' . $e->getMessage(),
            ], 500);
        }
    }

    /**
     * Get photo details
     * GET /api/photos/{photo}
     */
    public function show(Request $request, Photo $photo): JsonResponse
    {
        $this->authorizePhoto($request, $photo);

        return response()->json([
            'success' => true,
            'data' => new PhotoResource($photo),
        ]);
    }

    /**
     * Update photo information
     * PATCH /api/photos/{photo}
     */
    public function update(UpdatePhotoRequest $request, Photo $photo): JsonResponse
    {
        $this->authorizePhoto($request, $photo);

        try {
            $validated = $request->validated();

            $photo->update(Arr::only($validated, [
                'title',
                'description',
                'is_favorite',
                'is_private',
            ]));

            return response()->json([
                'success' => true,
                'message' => 'Cập nhật ảnh thành công.',
                'data' => new PhotoResource($photo),
            ]);
        } catch (\Throwable $e) {
            logger()->error('photo-update-api-error', [
                'photo_id' => $photo->id,
                'message' => $e->getMessage(),
                'exception' => $e,
            ]);

            return response()->json([
                'success' => false,
                'message' => 'Lỗi cập nhật ảnh: ' . $e->getMessage(),
            ], 500);
        }
    }

    /**
     * Delete photo (move to trash)
     * DELETE /api/photos/{photo}
     */
    public function destroy(Request $request, Photo $photo): JsonResponse
    {
        $this->authorizePhoto($request, $photo);

        try {
            if (!$photo->trashed()) {
                $photo->trashed_at = now();
                $photo->save();
                $photo->delete();
            }

            return response()->json([
                'success' => true,
                'message' => 'Ảnh đã được chuyển vào thùng rác.',
            ]);
        } catch (\Throwable $e) {
            logger()->error('photo-delete-api-error', [
                'photo_id' => $photo->id,
                'message' => $e->getMessage(),
                'exception' => $e,
            ]);

            return response()->json([
                'success' => false,
                'message' => 'Lỗi xoá ảnh: ' . $e->getMessage(),
            ], 500);
        }
    }

    /**
     * Permanently delete photo
     * DELETE /api/photos/{photo}/force
     */
    public function forceDelete(Request $request, Photo $photo): JsonResponse
    {
        $this->authorizePhoto($request, $photo);

        try {
            $this->deletePhysicalFiles($photo);
            $photo->forceDelete();

            $request->user()->decrement(
                'storage_used_bytes',
                min($photo->size_bytes, $request->user()->storage_used_bytes)
            );

            return response()->json([
                'success' => true,
                'message' => 'Ảnh đã được xoá vĩnh viễn.',
            ]);
        } catch (\Throwable $e) {
            logger()->error('photo-force-delete-api-error', [
                'photo_id' => $photo->id,
                'message' => $e->getMessage(),
                'exception' => $e,
            ]);

            return response()->json([
                'success' => false,
                'message' => 'Lỗi xoá vĩnh viễn: ' . $e->getMessage(),
            ], 500);
        }
    }

    /**
     * Toggle favorite status
     * POST /api/photos/{photo}/favorite
     */
    public function toggleFavorite(Request $request, Photo $photo): JsonResponse
    {
        $this->authorizePhoto($request, $photo);

        try {
            $photo->is_favorite = !$photo->is_favorite;
            $photo->save();

            return response()->json([
                'success' => true,
                'message' => $photo->is_favorite
                    ? 'Đã thêm ảnh vào mục yêu thích.'
                    : 'Đã bỏ ảnh khỏi mục yêu thích.',
                'data' => new PhotoResource($photo),
            ]);
        } catch (\Throwable $e) {
            logger()->error('photo-favorite-api-error', [
                'photo_id' => $photo->id,
                'message' => $e->getMessage(),
                'exception' => $e,
            ]);

            return response()->json([
                'success' => false,
                'message' => 'Lỗi cập nhật yêu thích: ' . $e->getMessage(),
            ], 500);
        }
    }

    /**
     * Restore photo from trash
     * POST /api/photos/{photo}/restore
     */
    public function restore(Request $request, Photo $photo): JsonResponse
    {
        $this->authorizePhoto($request, $photo);

        try {
            if ($photo->trashed()) {
                $photo->restore();
                $photo->trashed_at = null;
                $photo->save();
            }

            return response()->json([
                'success' => true,
                'message' => 'Ảnh đã được khôi phục.',
                'data' => new PhotoResource($photo),
            ]);
        } catch (\Throwable $e) {
            logger()->error('photo-restore-api-error', [
                'photo_id' => $photo->id,
                'message' => $e->getMessage(),
                'exception' => $e,
            ]);

            return response()->json([
                'success' => false,
                'message' => 'Lỗi khôi phục ảnh: ' . $e->getMessage(),
            ], 500);
        }
    }

    /**
     * Get photo file URL
     * GET /api/photos/{photo}/file
     */
    public function getFile(Request $request, Photo $photo): JsonResponse
    {
        $this->authorizePhoto($request, $photo);

        return response()->json([
            'success' => true,
            'data' => [
                'file_url' => $photo->file_url,
                'thumbnail_url' => $photo->thumbnail_url,
                'optimized_url' => $photo->optimized_url,
            ],
        ]);
    }

    /**
     * Authorize photo access
     */
    protected function authorizePhoto(Request $request, Photo $photo): void
    {
        abort_unless($photo->user_id === $request->user()->id, 403);
    }

    /**
     * Delete physical files from storage
     */
    protected function deletePhysicalFiles(Photo $photo): void
    {
        Storage::disk('photos')->delete(array_filter([
            $photo->storage_path,
            $photo->optimized_path,
            $photo->thumbnail_path,
        ]));
    }
}
