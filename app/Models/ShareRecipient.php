<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class ShareRecipient extends Model
{
    use HasFactory;

    protected $fillable = [
        'share_id',
        'recipient_id',
        'email',
        'status',
        'viewed_at',
        'last_accessed_at',
        'permissions',
    ];

    protected $casts = [
        'viewed_at' => 'datetime',
        'last_accessed_at' => 'datetime',
        'permissions' => 'array',
    ];

    public function share()
    {
        return $this->belongsTo(Share::class);
    }

    public function recipient()
    {
        return $this->belongsTo(User::class, 'recipient_id');
    }
}
