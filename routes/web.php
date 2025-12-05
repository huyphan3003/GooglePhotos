<?php

use App\Http\Controllers\AlbumController;
use App\Http\Controllers\FriendController;
use App\Http\Controllers\NotificationCenterController;
use App\Http\Controllers\PhotoController;
use App\Http\Controllers\PhotoLibraryController;
use App\Http\Controllers\ProfileController;
use App\Http\Controllers\SearchController;
use App\Http\Controllers\ShareController;
use App\Http\Controllers\SharedLibraryController;
use App\Http\Controllers\TrashController;
use App\Http\Controllers\UploadController;
use Illuminate\Support\Facades\Route;

Route::redirect('/', '/login')->name('home');

Route::middleware(['auth', 'verified'])->group(function () {
    Route::redirect('/dashboard', '/photos')->name('dashboard');

    Route::get('/photos', [PhotoLibraryController::class, 'index'])->name('photos.index');
    Route::get('/photos/favorites', [PhotoLibraryController::class, 'favorites'])->name('photos.favorites');
    Route::get('/photos/suggestions', [PhotoLibraryController::class, 'suggestions'])->name('photos.suggestions');
    Route::post('/photos', [PhotoController::class, 'store'])
        ->middleware('throttle.uploads')
        ->name('photos.store');
    Route::delete('/photos/{photo}', [PhotoController::class, 'destroy'])->name('photos.destroy');
    Route::post('/photos/{photo}/favorite', [PhotoController::class, 'favorite'])->name('photos.favorite');
    Route::post('/photos/{photo}/restore', [PhotoController::class, 'restore'])->withTrashed()->name('photos.restore');
    Route::delete('/photos/{photo}/force', [PhotoController::class, 'forceDelete'])->withTrashed()->name('photos.force-delete');

    Route::get('/albums', [AlbumController::class, 'index'])->name('albums.index');
    Route::get('/albums/create', [AlbumController::class, 'create'])->name('albums.create');
    Route::post('/albums', [AlbumController::class, 'store'])->name('albums.store');
    Route::get('/albums/{album:uuid}', [AlbumController::class, 'show'])->name('albums.show');
    Route::patch('/albums/{album:uuid}', [AlbumController::class, 'update'])->name('albums.update');
    Route::delete('/albums/{album:uuid}', [AlbumController::class, 'destroy'])->name('albums.destroy');
    Route::get('/albums/suggestions', [AlbumController::class, 'suggestions'])->name('albums.suggestions');

    Route::get('/shared', [SharedLibraryController::class, 'index'])->name('shared.index');
    Route::get('/shared/create', [SharedLibraryController::class, 'create'])->name('shared.create');
    Route::post('/shared', [ShareController::class, 'store'])->name('shared.store');

    Route::get('/friends', [FriendController::class, 'index'])->name('friends.index');
    Route::get('/friends/suggestions', [FriendController::class, 'suggestions'])->name('friends.suggestions');
    Route::post('/friends/request', [FriendController::class, 'sendRequest'])->name('friends.send-request');
    Route::post('/friends/invite-email', [FriendController::class, 'inviteByEmail'])->name('friends.invite-email');
    Route::post('/friends/{friendship}/accept', [FriendController::class, 'accept'])->name('friends.accept');
    Route::post('/friends/{friendship}/deny', [FriendController::class, 'deny'])->name('friends.deny');
    Route::post('/friends/{user}/block', [FriendController::class, 'block'])->name('friends.block');
    Route::post('/friends/{user}/unblock', [FriendController::class, 'unblock'])->name('friends.unblock');
    Route::post('/friends/{user}/unfriend', [FriendController::class, 'unfriend'])->name('friends.unfriend');

    Route::get('/notifications', [NotificationCenterController::class, 'index'])->name('notifications.index');
    Route::post('/notifications/{id}/read', [NotificationCenterController::class, 'markAsRead'])->name('notifications.mark-read');
    Route::post('/notifications/read-all', [NotificationCenterController::class, 'markAllAsRead'])->name('notifications.mark-all-read');

    Route::get('/trash', [TrashController::class, 'index'])->name('trash.index');
    Route::post('/trash/restore', [TrashController::class, 'restore'])->name('trash.restore');
    Route::delete('/trash', [TrashController::class, 'destroy'])->name('trash.destroy');

    Route::get('/uploads', [UploadController::class, 'create'])->name('uploads.create');

    Route::get('/quota', [\App\Http\Controllers\QuotaController::class, 'index'])->name('quota.index');

    Route::get('/search/suggestions', [SearchController::class, 'suggestions'])->name('search.suggestions');

    Route::get('/profile', [ProfileController::class, 'edit'])->name('profile.edit');
    Route::patch('/profile', [ProfileController::class, 'update'])->name('profile.update');
    Route::delete('/profile', [ProfileController::class, 'destroy'])->name('profile.destroy');
});

require __DIR__.'/auth.php';
