<?php

namespace App\Http\Controllers;

use App\Http\Requests\InviteFriendByEmailRequest;
use App\Http\Requests\SendFriendRequestRequest;
use App\Http\Resources\FriendResource;
use App\Mail\FriendInvitationForExistingUserMail;
use App\Mail\FriendInvitationMail;
use App\Models\Friendship;
use App\Models\User;
use App\Notifications\FriendAcceptedNotification;
use App\Notifications\FriendRequestNotification;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\Redirect;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;

class FriendController extends Controller
{
    public function index(Request $request): Response
    {
        $user = $request->user();
        $search = $request->string('q')->trim()->toString();

        // Nếu có search query, trả về kết quả search
        if (!empty($search)) {
            $users = User::where('id', '!=', $user->id)
                ->where(function ($builder) use ($search) {
                    $builder->where('name', 'like', "%{$search}%")
                        ->orWhere('username', 'like', "%{$search}%")
                        ->orWhere('email', 'like', "%{$search}%");
                })
                ->limit(20)
                ->get();

            return Inertia::render('Friends/Index', [
                'friends' => [],
                'requests' => [],
                'suggestions' => FriendResource::collection($users)->resolve(),
                'searchQuery' => $search,
            ]);
        }

        // Danh sách bạn bè đã chấp nhận
        $friends = $this->getAcceptedFriends($user);

        // Lời mời đang chờ (người khác gửi cho mình)
        $requests = $this->getPendingRequests($user);

        // Gợi ý kết bạn (chưa có quan hệ, không phải chính mình)
        $suggestions = $this->getFriendSuggestions($user);

        return Inertia::render('Friends/Index', [
            'friends' => FriendResource::collection($friends)->resolve(),
            'requests' => FriendResource::collection($requests)->resolve(),
            'suggestions' => FriendResource::collection($suggestions)->resolve(),
            'searchQuery' => '',
        ]);
    }

    public function sendRequest(SendFriendRequestRequest $request): RedirectResponse
    {
        $user = $request->user();
        $friendId = $request->integer('friend_id');
        $friend = User::findOrFail($friendId);

        // Kiểm tra đã có quan hệ chưa
        $existing = Friendship::where(function ($query) use ($user, $friendId) {
            $query->where('user_id', $user->id)
                ->where('friend_id', $friendId);
        })->orWhere(function ($query) use ($user, $friendId) {
            $query->where('user_id', $friendId)
                ->where('friend_id', $user->id);
        })->first();

        if ($existing) {
            return Redirect::back()->with('error', 'Đã có quan hệ với người dùng này.');
        }

        $friendship = null;
        DB::transaction(function () use ($user, $friendId, &$friendship) {
            $friendship = Friendship::create([
                'user_id' => $user->id,
                'friend_id' => $friendId,
                'initiator_id' => $user->id,
                'status' => 'pending',
            ]);
        });

        // Gửi notification cho người nhận
        $friend->notify(new FriendRequestNotification($user, $friendship));

        return Redirect::back()->with('success', 'Đã gửi lời mời kết bạn.');
    }

    public function accept(Request $request, Friendship $friendship): RedirectResponse
    {
        $user = $request->user();

        // Kiểm tra quyền: chỉ người nhận mới chấp nhận được
        if ($friendship->friend_id !== $user->id || $friendship->status !== 'pending') {
            abort(403, 'Không thể chấp nhận lời mời này.');
        }

        $friendship->load('initiator');
        $initiator = $friendship->initiator;
        $friendship->accept();

        // Gửi notification cho người gửi lời mời
        if ($initiator && $initiator->id !== $user->id) {
            $initiator->notify(new FriendAcceptedNotification($user));
        }

        return Redirect::back()->with('success', 'Đã chấp nhận lời mời kết bạn.');
    }

    public function deny(Request $request, Friendship $friendship): RedirectResponse
    {
        $user = $request->user();

        // Kiểm tra quyền: chỉ người nhận mới từ chối được
        if ($friendship->friend_id !== $user->id || $friendship->status !== 'pending') {
            abort(403, 'Không thể từ chối lời mời này.');
        }

        $friendship->delete();

        return Redirect::back()->with('success', 'Đã từ chối lời mời kết bạn.');
    }

    public function block(Request $request, User $user): RedirectResponse
    {
        $currentUser = $request->user();

        if ($currentUser->id === $user->id) {
            return Redirect::back()->with('error', 'Bạn không thể chặn chính mình.');
        }

        $friendship = Friendship::where(function ($query) use ($currentUser, $user) {
            $query->where('user_id', $currentUser->id)
                ->where('friend_id', $user->id);
        })->orWhere(function ($query) use ($currentUser, $user) {
            $query->where('user_id', $user->id)
                ->where('friend_id', $currentUser->id);
        })->first();

        if ($friendship) {
            $friendship->block($currentUser);
        } else {
            // Tạo mới nếu chưa có quan hệ
            Friendship::create([
                'user_id' => $currentUser->id,
                'friend_id' => $user->id,
                'initiator_id' => $currentUser->id,
                'status' => 'blocked',
                'blocked_by_id' => $currentUser->id,
                'blocked_at' => now(),
            ]);
        }

        return Redirect::back()->with('success', 'Đã chặn người dùng.');
    }

    public function unblock(Request $request, User $user): RedirectResponse
    {
        $currentUser = $request->user();

        $friendship = Friendship::where(function ($query) use ($currentUser, $user) {
            $query->where('user_id', $currentUser->id)
                ->where('friend_id', $user->id);
        })->orWhere(function ($query) use ($currentUser, $user) {
            $query->where('user_id', $user->id)
                ->where('friend_id', $currentUser->id);
        })->first();

        if ($friendship && $friendship->blocked_by_id === $currentUser->id) {
            $friendship->delete();
        }

        return Redirect::back()->with('success', 'Đã bỏ chặn người dùng.');
    }

    public function unfriend(Request $request, User $user): RedirectResponse
    {
        $currentUser = $request->user();

        $friendship = Friendship::where(function ($query) use ($currentUser, $user) {
            $query->where('user_id', $currentUser->id)
                ->where('friend_id', $user->id)
                ->where('status', 'accepted');
        })->orWhere(function ($query) use ($currentUser, $user) {
            $query->where('user_id', $user->id)
                ->where('friend_id', $currentUser->id)
                ->where('status', 'accepted');
        })->first();

        if ($friendship) {
            $friendship->delete();
        }

        return Redirect::back()->with('success', 'Đã hủy kết bạn.');
    }

    public function suggestions(Request $request): \Illuminate\Http\JsonResponse
    {
        $user = $request->user();
        $query = $request->string('q')->trim()->toString();

        if (empty($query) || strlen($query) < 2) {
            return response()->json([]);
        }

        $users = User::where('id', '!=', $user->id)
            ->where(function ($builder) use ($query) {
                $builder->where('name', 'like', "%{$query}%")
                    ->orWhere('username', 'like', "%{$query}%")
                    ->orWhere('email', 'like', "%{$query}%");
            })
            ->select('id', 'name', 'username', 'avatar_path')
            ->limit(5)
            ->get()
            ->map(function ($user) {
                return [
                    'id' => $user->id,
                    'text' => $user->name,
                    'subtext' => '@' . $user->username,
                    'type' => 'friend',
                    'avatar' => $user->avatar_url, // Accessor sẽ tự động tính toán
                ];
            });

        return response()->json($users->toArray());
    }

    protected function getAcceptedFriends(User $user): \Illuminate\Database\Eloquent\Collection
    {
        $friendIds = Friendship::where('user_id', $user->id)
            ->where('status', 'accepted')
            ->pluck('friend_id')
            ->toArray();

        $friendIdsFromOther = Friendship::where('friend_id', $user->id)
            ->where('status', 'accepted')
            ->pluck('user_id')
            ->toArray();

        $allFriendIds = array_unique(array_merge($friendIds, $friendIdsFromOther));

        return User::whereIn('id', $allFriendIds)->get();
    }

    protected function getPendingRequests(User $user): \Illuminate\Database\Eloquent\Collection
    {
        $friendIds = Friendship::where('friend_id', $user->id)
            ->where('status', 'pending')
            ->pluck('user_id')
            ->toArray();

        return User::whereIn('id', $friendIds)->get();
    }

    protected function getFriendSuggestions(User $user, int $limit = 10): \Illuminate\Database\Eloquent\Collection
    {
        // Lấy danh sách ID của tất cả người dùng đã có quan hệ (bạn bè, đã gửi/nhận lời mời, bị chặn)
        $relatedUserIds = Friendship::where('user_id', $user->id)
            ->pluck('friend_id')
            ->merge(Friendship::where('friend_id', $user->id)->pluck('user_id'))
            ->unique()
            ->push($user->id)
            ->toArray();

        // Gợi ý: người dùng khác chưa có quan hệ, có thể thêm logic phức tạp hơn (bạn chung, v.v.)
        return User::whereNotIn('id', $relatedUserIds)
            ->inRandomOrder()
            ->limit($limit)
            ->get();
    }

    public function inviteByEmail(InviteFriendByEmailRequest $request): RedirectResponse
    {
        $user = $request->user();
        $emails = collect($request->input('emails'))->unique()->filter();

        $invitedCount = 0;
        $errors = [];

        foreach ($emails as $email) {
            $emailSent = false;
            try {
                // Kiểm tra xem email đã có tài khoản chưa
                $existingUser = User::where('email', $email)->first();

                if ($existingUser) {
                    // Nếu đã có tài khoản, kiểm tra xem đã có quan hệ chưa
                    $existingFriendship = Friendship::where(function ($query) use ($user, $existingUser) {
                        $query->where('user_id', $user->id)
                            ->where('friend_id', $existingUser->id);
                    })->orWhere(function ($query) use ($user, $existingUser) {
                        $query->where('user_id', $existingUser->id)
                            ->where('friend_id', $user->id);
                    })->first();

                    if (!$existingFriendship) {
                        // Tạo friendship mới
                        $friendship = Friendship::create([
                            'user_id' => $user->id,
                            'friend_id' => $existingUser->id,
                            'initiator_id' => $user->id,
                            'status' => 'pending',
                        ]);
                        
                        // Gửi notification trong app
                        $existingUser->notify(new FriendRequestNotification($user, $friendship));
                        
                        // Gửi email thông báo
                        try {
                            $acceptUrl = route('friends.index', ['pending' => $friendship->id]);
                            Mail::to($email)->send(new FriendInvitationForExistingUserMail($user, $acceptUrl));
                            $emailSent = true;
                        } catch (\Throwable $mailError) {
                            logger()->warning('friend-invite-email-send-failed', [
                                'email' => $email,
                                'error' => $mailError->getMessage(),
                            ]);
                        }
                        
                        $invitedCount++;
                    } else {
                        // Đã có quan hệ rồi, vẫn gửi email thông báo (nếu đang pending)
                        if ($existingFriendship->status === 'pending') {
                            try {
                                $acceptUrl = route('friends.index', ['pending' => $existingFriendship->id]);
                                Mail::to($email)->send(new FriendInvitationForExistingUserMail($user, $acceptUrl));
                                $emailSent = true;
                            } catch (\Throwable $mailError) {
                                logger()->warning('friend-invite-email-send-failed', [
                                    'email' => $email,
                                    'error' => $mailError->getMessage(),
                                ]);
                            }
                        }
                        $invitedCount++;
                    }
                } else {
                    // Nếu chưa có tài khoản, gửi email mời đăng ký
                    $inviteToken = Str::random(32);
                    $inviteUrl = route('register', ['invite' => $inviteToken, 'email' => $email]);

                    // Lưu token vào cache để verify sau
                    cache()->put("invite_token:{$inviteToken}", [
                        'inviter_id' => $user->id,
                        'email' => $email,
                    ], now()->addDays(7));

                    // Gửi email mời đăng ký
                    try {
                        Mail::to($email)->send(new FriendInvitationMail($user, $inviteUrl));
                        $emailSent = true;
                    } catch (\Throwable $mailError) {
                        logger()->warning('friend-invite-email-send-failed', [
                            'email' => $email,
                            'error' => $mailError->getMessage(),
                        ]);
                    }
                    
                    $invitedCount++;
                }
                
                // Nếu không gửi được email, vẫn tính là đã mời (đã tạo friendship hoặc lưu token)
                // Không thêm vào errors để không làm người dùng lo lắng
            } catch (\Throwable $e) {
                logger()->error('friend-invite-failed', [
                    'email' => $email,
                    'error' => $e->getMessage(),
                    'trace' => $e->getTraceAsString(),
                ]);
                $errors[] = $email;
            }
        }

        if ($invitedCount > 0) {
            $mailDriver = config('mail.default');
            $message = "✓ Đã gửi lời mời đến {$invitedCount} " . ($invitedCount === 1 ? 'người' : 'người');
            
            if ($mailDriver === 'log') {
                $message .= " Email đã được ghi vào log file. Xem tại: storage/logs/laravel.log";
            } elseif (count($errors) > 0) {
                $message .= ". Một số email không gửi được - kiểm tra cấu hình SMTP trong .env.";
            } else {
                $message .= " Email đã được gửi!";
            }
            
            return Redirect::back()->with('success', $message);
        }

        $mailDriver = config('mail.default');
        $errorMessage = 'Không thể gửi lời mời. ';
        if ($mailDriver === 'log') {
            $errorMessage .= 'Email đang dùng driver "log" (chỉ ghi vào log, không gửi thật). Cấu hình SMTP trong .env để gửi email thật.';
        } else {
            $errorMessage .= 'Vui lòng kiểm tra cấu hình email trong file .env (MAIL_USERNAME, MAIL_PASSWORD, MAIL_FROM_ADDRESS).';
        }
        
        return Redirect::back()->with('error', $errorMessage);
    }
}
