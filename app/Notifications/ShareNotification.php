<?php

namespace App\Notifications;

use App\Models\Share;
use App\Models\User;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Notifications\Notification;

class ShareNotification extends Notification
{
    use Queueable;

    public function __construct(
        public User $fromUser,
        public Share $share,
    ) {
    }

    public function via(object $notifiable): array
    {
        return ['database'];
    }

    public function toArray(object $notifiable): array
    {
        $shareable = $this->share->shareable;
        $shareableType = $shareable instanceof \App\Models\Album ? 'album' : 'photo';
        $shareableName = $shareable->title ?? $shareable->original_filename ?? 'Nội dung';
        $shareableTypeLabel = $shareableType === 'album' ? 'album' : 'ảnh';

        return [
            'type' => 'share',
            'title' => "{$this->fromUser->name} đã chia sẻ {$shareableTypeLabel} với bạn",
            'description' => "@{$this->fromUser->username} đã chia sẻ \"{$shareableName}\" với bạn.",
            'action_url' => $shareableType === 'album'
                ? route('albums.show', $shareable->uuid)
                : route('photos.index'),
            'metadata' => [
                'from_user_id' => $this->fromUser->id,
                'from_user_name' => $this->fromUser->name,
                'from_user_username' => $this->fromUser->username,
                'share_id' => $this->share->id,
                'shareable_type' => $shareableType,
                'shareable_id' => $shareable->id,
            ],
        ];
    }
}


