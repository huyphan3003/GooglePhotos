<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Friendship extends Model
{
    use HasFactory;

    protected $fillable = [
        'user_id',
        'friend_id',
        'initiator_id',
        'status',
        'accepted_at',
        'blocked_by_id',
        'blocked_at',
        'last_interacted_at',
    ];

    protected $casts = [
        'accepted_at' => 'datetime',
        'blocked_at' => 'datetime',
        'last_interacted_at' => 'datetime',
    ];

    public function user()
    {
        return $this->belongsTo(User::class, 'user_id');
    }

    public function friend()
    {
        return $this->belongsTo(User::class, 'friend_id');
    }

    public function initiator()
    {
        return $this->belongsTo(User::class, 'initiator_id');
    }

    public function blocker()
    {
        return $this->belongsTo(User::class, 'blocked_by_id');
    }

    public function accept(): void
    {
        $this->status = 'accepted';
        $this->accepted_at = now();
        $this->last_interacted_at = now();
        $this->save();
    }

    public function block(User $by): void
    {
        $this->status = 'blocked';
        $this->blocked_by_id = $by->id;
        $this->blocked_at = now();
        $this->save();
    }
}
