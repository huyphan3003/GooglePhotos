<?php

namespace Tests\Feature;

use App\Models\Album;
use App\Models\Photo;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class AlbumTest extends TestCase
{
    use RefreshDatabase;

    public function test_user_can_create_album(): void
    {
        $user = User::factory()->create();
        $photo = Photo::factory()->create(['user_id' => $user->id]);

        $response = $this->actingAs($user)
            ->post(route('albums.store'), [
                'title' => 'Test Album',
                'description' => 'Test Description',
                'visibility' => 'private',
                'photoIds' => [$photo->id],
            ]);

        $response->assertRedirect();
        $response->assertSessionHas('success');

        $this->assertDatabaseHas('albums', [
            'user_id' => $user->id,
            'title' => 'Test Album',
        ]);

        $album = Album::where('title', 'Test Album')->first();
        $this->assertTrue($album->photos->contains($photo));
    }

    public function test_user_can_view_own_albums(): void
    {
        $user = User::factory()->create();
        $album = Album::factory()->create(['user_id' => $user->id]);

        $response = $this->actingAs($user)
            ->get(route('albums.index'));

        $response->assertOk();
        $response->assertInertia(fn ($page) => $page
            ->has('albums')
        );
    }
}


