<?php

namespace Tests\Feature;

use App\Models\Friendship;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class FriendshipTest extends TestCase
{
    use RefreshDatabase;

    public function test_user_can_send_friend_request(): void
    {
        $user = User::factory()->create();
        $friend = User::factory()->create();

        $response = $this->actingAs($user)
            ->post(route('friends.send-request'), [
                'friend_id' => $friend->id,
            ]);

        $response->assertRedirect();
        $response->assertSessionHas('success');

        $this->assertDatabaseHas('friendships', [
            'user_id' => $user->id,
            'friend_id' => $friend->id,
            'status' => 'pending',
        ]);
    }

    public function test_user_can_accept_friend_request(): void
    {
        $user = User::factory()->create();
        $friend = User::factory()->create();

        $friendship = Friendship::create([
            'user_id' => $friend->id,
            'friend_id' => $user->id,
            'initiator_id' => $friend->id,
            'status' => 'pending',
        ]);

        $response = $this->actingAs($user)
            ->post(route('friends.accept', $friendship));

        $response->assertRedirect();
        $response->assertSessionHas('success');

        $this->assertDatabaseHas('friendships', [
            'id' => $friendship->id,
            'status' => 'accepted',
        ]);
    }

    public function test_user_cannot_send_request_to_self(): void
    {
        $user = User::factory()->create();

        $response = $this->actingAs($user)
            ->post(route('friends.send-request'), [
                'friend_id' => $user->id,
            ]);

        $response->assertSessionHasErrors('friend_id');
    }
}


