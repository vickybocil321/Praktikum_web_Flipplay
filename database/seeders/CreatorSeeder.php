<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;

class CreatorSeeder extends Seeder
{
    public function run(): void
    {
        User::firstOrCreate(
            ['email' => 'creator@gmail.com'],
            [
                'name' => 'FlipPlay Creator',
                'password' => 'password123',
            ]
        );

        User::where('email', 'creator@gmail.com')->update(['role' => 'creator']);
    }
}

