<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\RateLimiter;
use Symfony\Component\HttpFoundation\Response;

class ThrottleUploads
{
    public function handle(Request $request, Closure $next): Response
    {
        $key = 'uploads:' . $request->user()?->id ?? $request->ip();

        if (RateLimiter::tooManyAttempts($key, config('media.upload.max_files_per_request', 25))) {
            return response()->json([
                'message' => 'Quá nhiều yêu cầu tải lên. Vui lòng thử lại sau.',
            ], 429);
        }

        RateLimiter::hit($key, 60); // Reset sau 60 giây

        return $next($request);
    }
}


