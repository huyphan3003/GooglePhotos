<?php

use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;

return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(
        web: __DIR__.'/../routes/web.php',
        api: __DIR__.'/../routes/api.php',
        commands: __DIR__.'/../routes/console.php',
        health: '/up',
    )
    ->withMiddleware(function (Middleware $middleware): void {
        $middleware->web(append: [
            \App\Http\Middleware\HandleInertiaRequests::class,
            \Illuminate\Http\Middleware\AddLinkHeadersForPreloadedAssets::class,
        ]);

        $middleware->web(prepend: [
            \App\Http\Middleware\RefreshCsrfToken::class,
        ]);

        $middleware->alias([
            'throttle.uploads' => \App\Http\Middleware\ThrottleUploads::class,
        ]);
    })
    ->withExceptions(function (Exceptions $exceptions): void {
        // Xử lý lỗi 419 CSRF token mismatch - tự động refresh token và retry
        $exceptions->render(function (\Illuminate\Session\TokenMismatchException $e, $request) {
            // Regenerate token để có token mới
            $request->session()->regenerateToken();
            
            if ($request->expectsJson() || $request->wantsJson()) {
                return response()->json([
                    'message' => 'CSRF token mismatch. Token has been refreshed.',
                    'error' => 'CSRF_TOKEN_MISMATCH',
                    'csrf_token' => csrf_token(),
                ], 419)->header('X-CSRF-TOKEN', csrf_token());
            }

            // Với Inertia, trả về response với token mới
            if ($request->header('X-Inertia')) {
                return response('', 419)
                    ->header('X-Inertia', 'true')
                    ->header('X-CSRF-TOKEN', csrf_token());
            }

            // Redirect về trang trước với token mới
            return redirect()->back()
                ->withInput()
                ->withErrors(['message' => 'Phiên làm việc đã hết hạn. Vui lòng thử lại.']);
        });
    })->create();
