<?php

namespace App\Mail;

use App\Models\User;
use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

class FriendInvitationForExistingUserMail extends Mailable
{
    use Queueable, SerializesModels;

    public function __construct(
        public User $inviter,
        public string $acceptUrl,
    ) {
    }

    public function envelope(): Envelope
    {
        return new Envelope(
            subject: "{$this->inviter->name} muốn kết bạn với bạn trên Google Photos Clone",
        );
    }

    public function content(): Content
    {
        return new Content(
            view: 'emails.friend-invitation-existing-user',
            with: [
                'inviter' => $this->inviter,
                'acceptUrl' => $this->acceptUrl,
            ],
        );
    }
}


