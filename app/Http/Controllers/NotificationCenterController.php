<?php

namespace App\Http\Controllers;

use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Redirect;
use Inertia\Inertia;
use Inertia\Response;

class NotificationCenterController extends Controller
{
    public function index(Request $request): Response
    {
        $user = $request->user();

        $notifications = $user->notifications()
            ->orderBy('created_at', 'desc')
            ->limit(50)
            ->get()
            ->map(function ($notification) {
                $data = $notification->data;
                return [
                    'id' => $notification->id,
                    'type' => $data['type'] ?? 'system',
                    'title' => $data['title'] ?? 'Thông báo',
                    'description' => $data['description'] ?? '',
                    'actionUrl' => $data['action_url'] ?? null,
                    'metadata' => $data['metadata'] ?? [],
                    'createdAt' => $notification->created_at->toIso8601String(),
                    'readAt' => $notification->read_at?->toIso8601String(),
                ];
            })
            ->toArray();

        $unreadCount = $user->unreadNotifications()->count();

        return Inertia::render('Notifications/Index', [
            'notifications' => $notifications,
            'unreadCount' => $unreadCount,
        ]);
    }

    public function markAsRead(Request $request, string $id): RedirectResponse
    {
        $user = $request->user();
        $notification = $user->notifications()->find($id);

        if ($notification && ! $notification->read_at) {
            $notification->markAsRead();
        }

        return Redirect::back()->with('success', 'Đã đánh dấu đã đọc.');
    }

    public function markAllAsRead(Request $request): RedirectResponse
    {
        $user = $request->user();
        $user->unreadNotifications->markAsRead();

        return Redirect::back()->with('success', 'Đã đánh dấu tất cả đã đọc.');
    }
}
