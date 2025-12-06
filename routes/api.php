<?php

use App\Http\Controllers\Api\PhotoApiController;
use Illuminate\Support\Facades\Route;

Route::middleware(['auth:sanctum'])->group(function () {
    // Photo Management APIs
    Route::prefix('photos')->group(function () {
        // List user's photos
        Route::get('/', [PhotoApiController::class, 'index'])
            ->name('api.photos.index');

        // Upload photos
        Route::post('/', [PhotoApiController::class, 'store'])
            ->middleware('throttle.uploads')
            ->name('api.photos.store');

        // Specific routes (must come before {photo} parameter routes)
        Route::get('/{photo}/file', [PhotoApiController::class, 'getFile'])
            ->name('api.photos.file');

        Route::post('/{photo}/favorite', [PhotoApiController::class, 'toggleFavorite'])
            ->name('api.photos.favorite');

        Route::post('/{photo}/restore', [PhotoApiController::class, 'restore'])
            ->withTrashed()
            ->name('api.photos.restore');

        Route::delete('/{photo}/force', [PhotoApiController::class, 'forceDelete'])
            ->withTrashed()
            ->name('api.photos.force-delete');

        // Generic routes (must come last)
        Route::get('/{photo}', [PhotoApiController::class, 'show'])
            ->name('api.photos.show');

        Route::patch('/{photo}', [PhotoApiController::class, 'update'])
            ->name('api.photos.update');

        Route::delete('/{photo}', [PhotoApiController::class, 'destroy'])
            ->name('api.photos.destroy');
    });
});
