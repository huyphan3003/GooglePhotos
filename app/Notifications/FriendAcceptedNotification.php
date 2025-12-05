<?php

namespace App\Notifications;

use App\Models\User;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Notifications\Notification;

class FriendAcceptedNotification extends Notification
{
    use Queueable;

    public function __construct(
        public User $fromUser,
    ) {
    }

    public function via(object $notifiable): array
    {
        return ['database'];
    }

    public function toArray(object $notifiable): array
    {
        return [
            'type' => 'friend_accepted',
            'title' => "{$this->fromUser->name} đã chấp nhận lời mời kết bạn",
            'description' => "@{$this->fromUser->username} đã chấp nhận lời mời kết bạn của bạn.",
            'action_url' => route('friends.index'),
            'metadata' => [
                'from_user_id' => $this->fromUser->id,
                'from_user_name' => $this->fromUser->name,
                'from_user_username' => $this->fromUser->username,
            ],
        ];
    }
}


