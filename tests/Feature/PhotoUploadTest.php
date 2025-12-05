<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class PhotoUploadTest extends TestCase
{
    use RefreshDatabase;

    public function test_user_can_upload_photo(): void
    {
        Storage::fake('photos');

        $user = User::factory()->create();
        $file = UploadedFile::fake()->image('photo.jpg', 1000, 1000);

        $response = $this->actingAs($user)
            ->post(route('photos.store'), [
                'files' => [$file],
            ]);

        $response->assertRedirect(route('photos.index'));
        $response->assertSessionHas('success');

        $this->assertDatabaseHas('photos', [
            'user_id' => $user->id,
            'original_filename' => 'photo.jpg',
        ]);
    }

    public function test_user_cannot_upload_invalid_file_type(): void
    {
        Storage::fake('photos');

        $user = User::factory()->create();
        $file = UploadedFile::fake()->create('document.pdf', 100);

        $response = $this->actingAs($user)
            ->post(route('photos.store'), [
                'files' => [$file],
            ]);

        $response->assertSessionHasErrors('files.0');
    }

    public function test_user_cannot_upload_file_exceeding_size_limit(): void
    {
        Storage::fake('photos');

        $user = User::factory()->create();
        $file = UploadedFile::fake()->image('large.jpg')->size(60000); // 60MB

        $response = $this->actingAs($user)
            ->post(route('photos.store'), [
                'files' => [$file],
            ]);

        $response->assertSessionHasErrors('files.0');
    }
}


