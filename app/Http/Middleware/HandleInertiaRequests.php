<?php

namespace App\Http\Middleware;

use Illuminate\Http\Request;
use Inertia\Middleware;

class HandleInertiaRequests extends Middleware
{
    /**
     * The root template that is loaded on the first page visit.
     *
     * @var string
     */
    protected $rootView = 'app';

    /**
     * Determine the current asset version.
     */
    public function version(Request $request): ?string
    {
        return parent::version($request);
    }

    /**
     * Define the props that are shared by default.
     *
     * @return array<string, mixed>
     */
    public function share(Request $request): array
    {
        $user = $request->user();

        $storage = null;
        if ($user) {
            $storage = [
                'usedBytes' => $user->storage_used_bytes ?? 0,
                'limitBytes' => $user->storage_limit_bytes ?? config('media.default_storage_limit_bytes'),
            ];
        }

        return [
            ...parent::share($request),
            'auth' => [
                'user' => $user,
            ],
            'unreadNotifications' => $user ? $user->unreadNotifications()->count() : 0,
            'meta' => [
                'storage' => $storage,
            ],
            'csrf' => csrf_token(),
        ];
    }
}
