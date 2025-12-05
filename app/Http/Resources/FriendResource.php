<?php

namespace App\Http\Resources;

use App\Models\Friendship;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class FriendResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        $user = $this->resource;
        $currentUser = $request->user();

        $friendship = $this->getFriendshipStatus($currentUser, $user);

        return [
            'id' => $user->id,
            'uuid' => $user->uuid,
            'name' => $user->name,
            'username' => $user->username,
            'email' => $user->email,
            'avatar' => $user->avatar_url,
            'bio' => $user->bio,
            'status' => $friendship['status'],
            'mutualCount' => $this->getMutualFriendsCount($currentUser, $user),
            'joinedAt' => $user->created_at->toIso8601String(),
            'friendship' => $friendship,
        ];
    }

    protected function getFriendshipStatus($currentUser, $user): array
    {
        if ($currentUser->id === $user->id) {
            return ['status' => 'self', 'friendship_id' => null];
        }

        $friendship = Friendship::where(function ($query) use ($currentUser, $user) {
            $query->where('user_id', $currentUser->id)
                ->where('friend_id', $user->id);
        })->orWhere(function ($query) use ($currentUser, $user) {
            $query->where('user_id', $user->id)
                ->where('friend_id', $currentUser->id);
        })->first();

        if (! $friendship) {
            return ['status' => 'none', 'friendship_id' => null];
        }

        $isInitiator = $friendship->initiator_id === $currentUser->id;
        $isPending = $friendship->status === 'pending';

        if ($isPending && $isInitiator) {
            return ['status' => 'requested', 'friendship_id' => $friendship->id];
        }

        if ($isPending && ! $isInitiator) {
            return ['status' => 'pending', 'friendship_id' => $friendship->id];
        }

        if ($friendship->status === 'accepted') {
            return ['status' => 'friend', 'friendship_id' => $friendship->id];
        }

        if ($friendship->status === 'blocked') {
            $isBlocker = $friendship->blocked_by_id === $currentUser->id;
            return [
                'status' => $isBlocker ? 'blocked_by_me' : 'blocked_me',
                'friendship_id' => $friendship->id,
            ];
        }

        return ['status' => 'none', 'friendship_id' => null];
    }

    protected function getMutualFriendsCount($currentUser, $user): int
    {
        if ($currentUser->id === $user->id) {
            return 0;
        }

        $currentUserFriends = Friendship::where('user_id', $currentUser->id)
            ->where('status', 'accepted')
            ->pluck('friend_id')
            ->toArray();

        $userFriends = Friendship::where('user_id', $user->id)
            ->where('status', 'accepted')
            ->pluck('friend_id')
            ->toArray();

        return count(array_intersect($currentUserFriends, $userFriends));
    }
}

