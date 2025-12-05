<?php

namespace App\Http\Controllers;

use App\Models\Photo;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class QuotaController extends Controller
{
    public function index(Request $request): Response
    {
        $user = $request->user();

        $stats = [
            'usedBytes' => $user->storage_used_bytes ?? 0,
            'limitBytes' => $user->storage_limit_bytes ?? config('media.default_storage_limit_bytes'),
            'usedPercent' => $user->storage_limit_bytes
                ? min(100, round(($user->storage_used_bytes / $user->storage_limit_bytes) * 100, 2))
                : 0,
        ];

        // Phân tích theo loại media
        $byType = Photo::where('user_id', $user->id)
            ->whereNull('trashed_at')
            ->selectRaw('media_type, COUNT(*) as count, SUM(size_bytes) as total_bytes')
            ->groupBy('media_type')
            ->get()
            ->mapWithKeys(function ($item) {
                return [
                    $item->media_type => [
                        'count' => (int) $item->count,
                        'bytes' => (int) $item->total_bytes,
                    ],
                ];
            })
            ->toArray();

        // Phân tích theo thời gian (30 ngày gần đây)
        $recentUploads = Photo::where('user_id', $user->id)
            ->whereNull('trashed_at')
            ->where('created_at', '>=', now()->subDays(30))
            ->selectRaw('DATE(created_at) as date, COUNT(*) as count, SUM(size_bytes) as bytes')
            ->groupBy('date')
            ->orderBy('date', 'desc')
            ->get()
            ->map(function ($item) {
                return [
                    'date' => $item->date,
                    'count' => (int) $item->count,
                    'bytes' => (int) $item->bytes,
                ];
            })
            ->toArray();

        return Inertia::render('Quota/Index', [
            'stats' => $stats,
            'byType' => $byType,
            'recentUploads' => $recentUploads,
        ]);
    }
}


