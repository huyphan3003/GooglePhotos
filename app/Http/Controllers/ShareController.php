<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreShareRequest;
use App\Models\Friendship;
use App\Models\Share;
use App\Models\ShareRecipient;
use App\Models\User;
use App\Notifications\ShareNotification;
use Carbon\CarbonImmutable;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Redirect;

class ShareController extends Controller
{
    public function store(StoreShareRequest $request): RedirectResponse
    {
        $user = $request->user();
        $data = $request->validated();

        $shareable = match ($data['target_type']) {
            'album' => $user->albums()->where('uuid', $data['album_uuid'])->firstOrFail(),
            'photo' => $user->photos()->where('id', $data['photo_id'])->firstOrFail(),
            default => abort(422, 'Nội dung chia sẻ không hợp lệ.'),
        };

        $shareType = $data['share_type'] ?? 'link';

        return DB::transaction(function () use ($user, $data, $shareable, $shareType) {
            $share = Share::create([
                'owner_id' => $user->id,
                'shareable_type' => $shareable::class,
                'shareable_id' => $shareable->id,
                'share_type' => $shareType,
                'password' => $data['password'] ? Hash::make($data['password']) : null,
                'expires_at' => $data['expires_at'] ? CarbonImmutable::parse($data['expires_at']) : null,
                'notify_on_access' => $data['notify_on_access'] ?? false,
                'permissions' => [
                    'canDownload' => $data['allow_download'] ?? true,
                ],
            ]);

            // Nếu chia sẻ cho bạn bè
            if ($shareType === 'friends') {
                if (empty($data['friend_ids']) || ! is_array($data['friend_ids'])) {
                    return Redirect::back()
                        ->withErrors(['friend_ids' => 'Vui lòng chọn ít nhất một bạn bè để chia sẻ.'])
                        ->withInput();
                }

                $friendIds = collect($data['friend_ids'])->unique()->filter();

                if ($friendIds->isEmpty()) {
                    return Redirect::back()
                        ->withErrors(['friend_ids' => 'Vui lòng chọn ít nhất một bạn bè để chia sẻ.'])
                        ->withInput();
                }

                // Kiểm tra xem có phải bạn bè không
                $validFriendIds = Friendship::where('user_id', $user->id)
                    ->where('status', 'accepted')
                    ->whereIn('friend_id', $friendIds)
                    ->pluck('friend_id')
                    ->merge(
                        Friendship::where('friend_id', $user->id)
                            ->where('status', 'accepted')
                            ->whereIn('user_id', $friendIds)
                            ->pluck('user_id')
                    )
                    ->unique()
                    ->toArray();

                if (empty($validFriendIds)) {
                    return Redirect::back()
                        ->withErrors(['friend_ids' => 'Không tìm thấy bạn bè hợp lệ. Vui lòng chọn bạn bè khác.'])
                        ->withInput();
                }

                // Tạo recipients và gửi notifications
                foreach ($validFriendIds as $friendId) {
                    ShareRecipient::create([
                        'share_id' => $share->id,
                        'recipient_id' => $friendId,
                        'status' => 'pending',
                        'permissions' => $share->permissions,
                    ]);

                    $friend = User::find($friendId);
                    if ($friend) {
                        $friend->notify(new ShareNotification($user, $share));
                    }
                }

                return Redirect::route('shared.index')
                    ->with('success', 'Đã chia sẻ với ' . count($validFriendIds) . ' bạn bè.');
            }

            // Chia sẻ qua link
            return Redirect::route('shared.index')
                ->with('success', 'Đã tạo liên kết chia sẻ mới.')
                ->with('share_link', $share->token ? url("/share/{$share->token}") : null);
        });
    }
}

