<?php

namespace Database\Factories;

use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;

/**
 * @extends \Illuminate\Database\Eloquent\Factories\Factory<\App\Models\User>
 */
class UserFactory extends Factory
{
    /**
     * The current password being used by the factory.
     */
    protected static ?string $password;

    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        $storageLimit = fake()->numberBetween(5, 50) * 1024 * 1024 * 1024; // 5-50 GB

        return [
            'name' => fake()->name(),
            'username' => Str::slug(fake()->unique()->userName()),
            'email' => fake()->unique()->safeEmail(),
            'email_verified_at' => now(),
            'password' => static::$password ??= Hash::make('password'),
            'avatar_path' => null,
            'bio' => fake()->sentence(),
            'storage_used_bytes' => fake()->numberBetween(0, (int) ($storageLimit * 0.5)),
            'storage_limit_bytes' => $storageLimit,
            'preferences' => [
                'theme' => fake()->randomElement(['light', 'dark']),
                'locale' => fake()->randomElement(['en', 'vi']),
                'notifications' => true,
            ],
            'remember_token' => Str::random(10),
        ];
    }

    /**
     * Indicate that the model's email address should be unverified.
     */
    public function unverified(): static
    {
        return $this->state(fn (array $attributes) => [
            'email_verified_at' => null,
        ]);
    }
}
