<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Support\Str;

class Album extends Model
{
    use HasFactory;
    use SoftDeletes;

    protected $fillable = [
        'uuid',
        'user_id',
        'title',
        'description',
        'cover_photo_id',
        'visibility',
        'is_auto',
        'auto_rules',
        'filters',
        'generated_at',
        'shared_at',
    ];

    protected $casts = [
        'auto_rules' => 'array',
        'filters' => 'array',
        'is_auto' => 'boolean',
        'generated_at' => 'datetime',
        'shared_at' => 'datetime',
    ];

    protected static function booted(): void
    {
        static::creating(function (Album $album): void {
            $album->uuid ??= (string) Str::uuid();
        });

        // Xóa tất cả Share liên quan khi album bị xóa
        static::deleting(function (Album $album): void {
            // Xóa tất cả Share records liên quan đến album này
            $album->shares()->delete();
        });
    }

    public function getRouteKeyName(): string
    {
        return 'uuid';
    }

    public function user()
    {
        return $this->belongsTo(User::class);
    }

    public function coverPhoto()
    {
        return $this->belongsTo(Photo::class, 'cover_photo_id');
    }

    public function photos()
    {
        return $this->belongsToMany(Photo::class)
            ->withPivot(['position', 'added_by', 'added_at'])
            ->withTimestamps()
            ->orderByPivot('position');
    }

    public function shares()
    {
        return $this->morphMany(Share::class, 'shareable');
    }

    public function scopeVisibleTo($query, User $user)
    {
        return $query->where(function ($query) use ($user) {
            $query->where('visibility', 'private')->where('user_id', $user->id)
                ->orWhere(function ($query) use ($user) {
                    $query->where('visibility', 'friends')
                        ->whereHas('user.friends', function ($friendQuery) use ($user) {
                            $friendQuery->where('friend_id', $user->id)->where('status', 'accepted');
                        });
                })->orWhere(function ($query) use ($user) {
                    $query->where('visibility', 'link')
                        ->whereHas('shares.recipients', function ($recipientQuery) use ($user) {
                            $recipientQuery->where('recipient_id', $user->id);
                        });
                });
        });
    }
}
