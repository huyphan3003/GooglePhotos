<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Support\Str;

class Share extends Model
{
    use HasFactory;
    use SoftDeletes;

    protected $fillable = [
        'uuid',
        'owner_id',
        'shareable_type',
        'shareable_id',
        'share_type',
        'token',
        'password',
        'expires_at',
        'max_downloads',
        'download_count',
        'notify_on_access',
        'is_revoked',
        'revoked_at',
        'permissions',
    ];

    protected $casts = [
        'expires_at' => 'datetime',
        'revoked_at' => 'datetime',
        'permissions' => 'array',
        'notify_on_access' => 'boolean',
        'is_revoked' => 'boolean',
    ];

    protected static function booted(): void
    {
        static::creating(function (Share $share): void {
            $share->uuid ??= (string) Str::uuid();
            $share->token ??= bin2hex(random_bytes(16));
        });
    }

    public function getRouteKeyName(): string
    {
        return 'uuid';
    }

    public function owner()
    {
        return $this->belongsTo(User::class, 'owner_id');
    }

    public function shareable()
    {
        return $this->morphTo();
    }

    public function recipients()
    {
        return $this->hasMany(ShareRecipient::class);
    }

    public function scopeActive($query)
    {
        return $query->where('is_revoked', false)
            ->where(function ($query) {
                $query->whereNull('expires_at')->orWhere('expires_at', '>', now());
            });
    }

    public function revoke(): void
    {
        $this->is_revoked = true;
        $this->revoked_at = now();
        $this->save();
    }
}
