<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;

class UserSeeder extends Seeder
{
    public function run(): void
    {
        User::firstOrCreate(
            ['email' => 'user@gmail.com'],
            [
                'name' => 'FlipPlay User',
                'password' => 'password123',
            ]
        );
    }
}

