<?php

namespace App\Notifications;

use App\Models\Friendship;
use App\Models\User;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

class FriendRequestNotification extends Notification
{
    use Queueable;

    public function __construct(
        public User $fromUser,
        public Friendship $friendship,
    ) {
    }

    public function via(object $notifiable): array
    {
        return ['database'];
    }

    public function toArray(object $notifiable): array
    {
        return [
            'type' => 'friend_request',
            'title' => "{$this->fromUser->name} đã gửi lời mời kết bạn",
            'description' => "@{$this->fromUser->username} muốn kết bạn với bạn.",
            'action_url' => route('friends.index'),
            'metadata' => [
                'from_user_id' => $this->fromUser->id,
                'from_user_name' => $this->fromUser->name,
                'from_user_username' => $this->fromUser->username,
                'friendship_id' => $this->friendship->id,
            ],
        ];
    }
}


