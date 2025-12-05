<?php

namespace App\Models;

use App\Models\Album;
use App\Models\Friendship;
use App\Models\Photo;
use App\Models\Share;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Illuminate\Support\Str;

class User extends Authenticatable
{
    /** @use HasFactory<\Database\Factories\UserFactory> */
    use HasFactory, Notifiable;

    /**
     * The attributes that are mass assignable.
     *
     * @var list<string>
     */
    protected $fillable = [
        'name',
        'username',
        'email',
        'password',
        'avatar_path',
        'bio',
        'storage_used_bytes',
        'storage_limit_bytes',
        'preferences',
    ];

    /**
     * The attributes that should be hidden for serialization.
     *
     * @var list<string>
     */
    protected $hidden = [
        'password',
        'remember_token',
    ];

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'password' => 'hashed',
            'preferences' => 'array',
        ];
    }

    protected static function booted(): void
    {
        static::creating(function (User $user): void {
            $user->uuid ??= (string) Str::uuid();
            $user->username ??= 'user_' . Str::lower(Str::random(10));
        });
    }

    public function photos()
    {
        return $this->hasMany(Photo::class);
    }

    public function albums()
    {
        return $this->hasMany(Album::class);
    }

    public function friendships()
    {
        return $this->hasMany(Friendship::class);
    }

    public function friends()
    {
        return $this->belongsToMany(
            User::class,
            'friendships',
            'user_id',
            'friend_id'
        )->withPivot(['status', 'accepted_at', 'blocked_by_id'])->withTimestamps();
    }

    public function receivedShares()
    {
        return $this->belongsToMany(Share::class, 'share_recipients', 'recipient_id', 'share_id')
            ->withPivot(['status', 'viewed_at', 'last_accessed_at', 'permissions'])
            ->withTimestamps();
    }

    public function sentShares()
    {
        return $this->hasMany(Share::class, 'owner_id');
    }

    public function getAvatarUrlAttribute(): ?string
    {
        return $this->avatar_path
            ? asset('storage/' . $this->avatar_path)
            : null;
    }
}
