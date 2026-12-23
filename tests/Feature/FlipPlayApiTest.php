<?php

namespace Tests\Feature;

use App\Models\Media;
use App\Models\User;
use App\Models\Viewer;
use Database\Seeders\CreatorSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class FlipPlayApiTest extends TestCase
{
    use RefreshDatabase;

    public function test_jwt_register_login_me_and_logout_blacklist(): void
    {

        $registerResponse = $this->postJson('/api/auth/register', [
            'name' => 'Vicky User',
            'email' => 'vicky@flipplay.test',
            'password' => 'password123',
            'role' => 'creator',
        ]);

        $registerResponse->assertStatus(201)
            ->assertJsonPath('user.email', 'vicky@flipplay.test')
            ->assertJsonPath('user.role', 'user');

        $this->getJson('/api/auth/me')->assertStatus(401);

        $loginResponse = $this->postJson('/api/auth/login', [
            'email' => 'vicky@flipplay.test',
            'password' => 'password123',
        ]);

        $loginResponse->assertStatus(200)
            ->assertJsonStructure(['message', 'user', 'token']);

        $token = $loginResponse->json('token');

        $this->withHeader('Authorization', "Bearer {$token}")
            ->getJson('/api/auth/me')
            ->assertStatus(200)
            ->assertJsonPath('user.email', 'vicky@flipplay.test');

        $this->withHeader('Authorization', "Bearer {$token}")
            ->postJson('/api/auth/logout')
            ->assertStatus(200);

        $this->withHeader('Authorization', "Bearer {$token}")
            ->getJson('/api/auth/me')
            ->assertStatus(401);
    }

    public function test_rbac_restricts_creator_studio_to_creator_role(): void
    {
        $this->seed(CreatorSeeder::class);

        $user = User::create([
            'name' => 'Regular User',
            'email' => 'user@flipplay.test',
            'password' => 'password123',
        ]);

        $userToken = auth('api')->login($user);

        $this->withHeader('Authorization', "Bearer {$userToken}")
            ->getJson('/api/creator-studio/media')
            ->assertStatus(403);

        $this->withHeader('Authorization', "Bearer {$userToken}")
            ->postJson('/api/creator-studio/media', [
                'title' => 'Blocked Content',
                'type' => 'anime',
                'release_year' => 2025,
            ])
            ->assertStatus(403);
    }

    public function test_creator_studio_crud_and_thumbnail_upload(): void
    {
        Storage::fake('public');
        $this->seed(CreatorSeeder::class);

        $login = $this->postJson('/api/auth/login', [
            'email' => 'creator@flipplay.test',
            'password' => 'password123',
        ])->assertStatus(200);

        $creatorToken = $login->json('token');
        $headers = ['Authorization' => "Bearer {$creatorToken}"];

        $thumbnail = UploadedFile::fake()->image('cover.jpg', 300, 300);
        $create = $this->withHeaders($headers)->post('/api/creator-studio/media', [
            'title' => 'Attack on Titan',
            'type' => 'anime',
            'release_year' => 2013,
            'episode_count' => 87,
            'genre' => 'Action, Dark Fantasy',
            'thumbnail' => $thumbnail,
        ]);

        $create->assertStatus(201)
            ->assertJsonPath('data.title', 'Attack on Titan');

        $mediaId = $create->json('data.id');
        $storedPath = $create->json('data.thumbnail_path');
        $this->assertNotNull($storedPath);
        Storage::disk('public')->assertExists($storedPath);

        $this->getJson('/api/media')
            ->assertStatus(200)
            ->assertJsonCount(1, 'data');

        $this->getJson("/api/media/{$mediaId}")
            ->assertStatus(200)
            ->assertJsonPath('data.thumbnail_path', $storedPath);

        $newThumb = UploadedFile::fake()->image('new_cover.png', 300, 300);
        $update = $this->withHeaders($headers)->patch("/api/creator-studio/media/{$mediaId}", [
            'episode_count' => 89,
            'thumbnail' => $newThumb,
        ]);

        $update->assertStatus(200)
            ->assertJsonPath('data.episode_count', 89);

        $newStoredPath = $update->json('data.thumbnail_path');
        Storage::disk('public')->assertMissing($storedPath);
        Storage::disk('public')->assertExists($newStoredPath);

        $this->withHeaders($headers)
            ->deleteJson("/api/creator-studio/media/{$mediaId}")
            ->assertStatus(200);

        Storage::disk('public')->assertMissing($newStoredPath);
        $this->assertDatabaseMissing('media', ['id' => $mediaId]);
    }

    public function test_authenticated_user_can_manage_watchlist(): void
    {
        $viewer = Viewer::create(['name' => 'Vicky', 'email' => 'vicky@flipplay.test']);
        $media = Media::create([
            'title' => 'Jujutsu Kaisen',
            'type' => 'anime',
            'release_year' => 2020,
            'episode_count' => 24,
            'genre' => 'Action',
        ]);

        $this->getJson("/api/viewers/{$viewer->id}/watchlist")->assertStatus(401);

        $user = User::create([
            'name' => 'Vicky',
            'email' => 'viewer_user@flipplay.test',
            'password' => 'password123',
        ]);
        $token = $this->postJson('/api/auth/login', [
            'email' => 'viewer_user@flipplay.test',
            'password' => 'password123',
        ])->json('token');

        $this->withHeader('Authorization', "Bearer {$token}")
            ->postJson("/api/viewers/{$viewer->id}/watchlist", ['media_id' => $media->id])
            ->assertStatus(201)
            ->assertJsonCount(1, 'data.watchlist');

        $this->withHeader('Authorization', "Bearer {$token}")
            ->deleteJson("/api/viewers/{$viewer->id}/watchlist/{$media->id}")
            ->assertStatus(200);
    }
}
