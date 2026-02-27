<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;
use App\Models\User;

class UserSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $users = [
            [
                'name' => 'Admin System',
                'email' => 'info@ngoforum.org.kh',
                'password' => Hash::make('ngoforum2026@M&ESystem'),
                'role' => 'admin',
                'image' => null,
                'program' => 'Admin System',
                'position' => 'Admin System' ,
                'email_verified_at' => now(),
            ],
            [
                'name' => 'Mr. Saroeun Soeung',
                'email' => 'saroeun@ngoforum.org.kh',
                'password' => Hash::make('saroeun2026@M&ESystem'),
                'role' => 'admin',
                'image' => null,
                'program' => 'ED',
                'position' => 'Executive Director' ,
                'email_verified_at' => now(),
            ],
            [
                'name' => 'Mr. Vicheth Chan',
                'email' => 'vicheth@ngoforum.org.kh',
                'password' => Hash::make('vicheth2026NEW@MESystem'),
                'role' => 'manager',
                'image' => null,
                'program' => 'RITI',
                'position' => 'RITI Manager Program' ,
                'email_verified_at' => now(),
            ],
            [
                'name' => 'Mr. Sophal Mar',
                'email' => 'sophal@ngoforum.org.kh',
                'password' => Hash::make('sophal2026NEW@MESystem'),
                'role' => 'manager',
                'image' => null,
                'program' => 'PALI',
                'position' => 'PALI Manager Program' ,
                'email_verified_at' => now(),
            ],
            [
                'name' => 'Ms. Tola Chay',
                'email' => 'tola@ngoforum.org.kh',
                'password' => Hash::make('tola2026NEW@MESystem'),
                'role' => 'employee',
                'image' => null,
                'program' => 'PALI',
                'position' => 'Project Coordinator' ,
                'email_verified_at' => now(),
            ],
        ];

        foreach ($users as $user) {
            User::updateOrCreate(
                ['email' => $user['email']],
                $user
            );
        }
    }
}
