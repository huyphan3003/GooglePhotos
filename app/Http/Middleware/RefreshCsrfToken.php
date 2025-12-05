<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class RefreshCsrfToken
{
    /**
     * Handle an incoming request.
     *
     * @param  \Closure(\Illuminate\Http\Request): (\Symfony\Component\HttpFoundation\Response)  $next
     */
    public function handle(Request $request, Closure $next): Response
    {
        $response = $next($request);

        // Thêm CSRF token vào response header để frontend có thể cập nhật
        // Chỉ refresh token nếu request thành công và là POST/PUT/PATCH/DELETE
        if (in_array($request->method(), ['POST', 'PUT', 'PATCH', 'DELETE']) 
            && $response->getStatusCode() < 400
            && $request->session()) {
            $request->session()->regenerateToken();
        }

        // Luôn thêm CSRF token vào header để frontend có thể cập nhật
        if ($response instanceof \Illuminate\Http\Response) {
            $response->headers->set('X-CSRF-TOKEN', csrf_token());
        }

        return $response;
    }
}

