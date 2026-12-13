<?php

namespace Database\Seeders;

use App\Models\Property;
use App\Models\Review;
use App\Models\Room;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        $admin = User::create([
            'name' => 'System Admin',
            'email' => 'admin@staybook.com',
            'phone' => '+1 555-010-0001',
            'role' => 'admin',
            'password' => Hash::make('admin12345'),
        ]);

        $host = User::create([
            'name' => 'Global Hospitality Group',
            'email' => 'host@staybook.com',
            'phone' => '+1 555-010-9900',
            'role' => 'host',
            'password' => Hash::make('password123'),
        ]);

        $guest = User::create([
            'name' => 'Alex Traveler',
            'email' => 'guest@staybook.com',
            'phone' => '+1 555-019-2834',
            'role' => 'guest',
            'password' => Hash::make('password123'),
        ]);

        $imagesPool = [
            'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1200&q=80',
            'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=1200&q=80',
            'https://images.unsplash.com/photo-1571896349842-33c89424de2d?auto=format&fit=crop&w=1200&q=80',
            'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=1200&q=80',
            'https://images.unsplash.com/photo-1618773928121-c32242e63f39?auto=format&fit=crop&w=1200&q=80',
            'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=1200&q=80',
            'https://images.unsplash.com/photo-1540541338287-41700207dee6?auto=format&fit=crop&w=1200&q=80',
            'https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?auto=format&fit=crop&w=1200&q=80',
            'https://images.unsplash.com/photo-1570077188670-e3a8d69ac5ff?auto=format&fit=crop&w=1200&q=80',
        ];

        $types = ['hotel', 'apartment', 'resort', 'villa', 'hostel'];
        $prefixes = ['Grand', 'Royal', 'Golden', 'Sunset', 'Riverside', 'Heritage', 'Emerald', 'Horizon', 'Palm', 'Garden'];
        $suffixes = ['Hotel', 'Homestay', 'Resort', 'Boutique Villa', 'Suites', 'Eco Lodge', 'Residence', 'Sanctuary', 'Inn', 'Palace'];
        $amenitiesList = [
            ['Free WiFi', 'Air Conditioning', 'Swimming Pool', 'Airport Shuttle'],
            ['Free WiFi', 'Garden View', 'Local Breakfast', 'Bicycle Rental'],
            ['Free WiFi', 'Spa & Wellness', 'Fitness Center', 'Restaurant'],
            ['Free WiFi', 'Ocean Breeze', 'Balcony', '24-Hour Front Desk'],
        ];

        // Target destinations: 10 properties each
        $targets = [
            // Cambodia (6 cities x 10 = 60)
            ['city' => 'Siem Reap', 'country' => 'Cambodia', 'street' => 'Charles De Gaulle Blvd', 'lat' => 13.3633, 'lng' => 103.8564, 'featured' => true],
            ['city' => 'Kampot', 'country' => 'Cambodia', 'street' => 'Riverfront Road', 'lat' => 10.5942, 'lng' => 104.1814, 'featured' => false],
            ['city' => 'Kep', 'country' => 'Cambodia', 'street' => 'Beach Road, Kep National Park', 'lat' => 10.4829, 'lng' => 104.3167, 'featured' => false],
            ['city' => 'Sihanoukville', 'country' => 'Cambodia', 'street' => 'Ochheuteal Beach Blvd', 'lat' => 10.6093, 'lng' => 103.5296, 'featured' => false],
            ['city' => 'Koh Kong', 'country' => 'Cambodia', 'street' => 'Khemarak Phoumin Ave', 'lat' => 11.6153, 'lng' => 102.9838, 'featured' => false],
            ['city' => 'Phnom Penh', 'country' => 'Cambodia', 'street' => 'Preah Monivong Blvd', 'lat' => 11.5564, 'lng' => 104.9282, 'featured' => true],

            // Indonesia (1 city x 10 = 10)
            ['city' => 'Bali', 'country' => 'Indonesia', 'street' => 'Jl. Raya Uluwatu, Badung', 'lat' => -8.4095, 'lng' => 115.1889, 'featured' => true],

            // Japan (1 city x 10 = 10)
            ['city' => 'Tokyo', 'country' => 'Japan', 'street' => '2-14-8 Nishi-Shinjuku', 'lat' => 35.6762, 'lng' => 139.6503, 'featured' => true],

            // South Korea (1 city x 10 = 10)
            ['city' => 'Seoul', 'country' => 'South Korea', 'street' => '110 Sejong-daero, Jung-gu', 'lat' => 37.5665, 'lng' => 126.9780, 'featured' => false],

            // China (1 city x 10 = 10)
            ['city' => 'Shanghai', 'country' => 'China', 'street' => 'The Bund, Huangpu District', 'lat' => 31.2304, 'lng' => 121.4737, 'featured' => false],
        ];

        $counter = 1;
        foreach ($targets as $t) {
            for ($i = 1; $i <= 10; $i++) {
                $prefix = $prefixes[($i - 1) % count($prefixes)];
                $suffix = $suffixes[($i + $counter) % count($suffixes)];
                $type = $types[($i - 1) % count($types)];
                $title = "{$prefix} {$t['city']} {$suffix} #{$i}";
                $lat = round($t['lat'] + (($i - 5) * 0.008), 6);
                $lng = round($t['lng'] + ((($i % 3) - 1) * 0.009), 6);
                $queryPlace = urlencode("{$title}, {$t['city']}, {$t['country']}");
                $mapsUrl = "https://www.google.com/maps/search/?api=1&query={$queryPlace}";

                $img1 = $imagesPool[($counter + $i) % count($imagesPool)];
                $img2 = $imagesPool[($counter + $i + 2) % count($imagesPool)];
                $img3 = $imagesPool[($counter + $i + 4) % count($imagesPool)];

                $guestRating = round(min(9.9, max(7.6, 8.0 + (($i * 0.2) % 1.8))), 1);
                $stars = ($i % 5) + 1;
                if ($stars < 3) $stars = 4;

                $property = Property::create([
                    'host_id' => $host->id,
                    'title' => $title,
                    'slug' => Str::slug($title) . '-' . $counter,
                    'property_type' => $type,
                    'city' => $t['city'],
                    'country' => $t['country'],
                    'address' => "{$i}0{$i} {$t['street']}, {$t['city']}",
                    'google_maps_url' => $mapsUrl,
                    'distance_from_center_km' => round(0.5 + ($i * 0.4), 1),
                    'star_rating' => $stars,
                    'guest_rating' => $guestRating,
                    'review_count' => 25 + ($i * 17),
                    'description' => "Welcome to {$title} in {$t['city']}, {$t['country']}. Enjoy comfortable rooms, warm hospitality, and convenient access to local attractions, dining, and transport.",
                    'amenities' => $amenitiesList[$i % count($amenitiesList)],
                    'images' => [$img1, $img2, $img3],
                    'free_cancellation' => $i % 2 === 0,
                    'breakfast_included' => $i % 3 !== 0,
                    'is_featured' => $t['featured'] && $i <= 2,
                ]);

                $basePrice = 35 + ($i * 22);
                Room::create([
                    'property_id' => $property->id,
                    'name' => $i % 2 === 0 ? 'Deluxe King Room' : 'Standard Twin / Double Room',
                    'bed_type' => $i % 2 === 0 ? '1 King Bed' : '1 Queen Bed',
                    'max_adults' => 2,
                    'max_children' => 1,
                    'size_sqm' => 28 + ($i * 2),
                    'price_per_night' => $basePrice,
                    'total_inventory' => 6,
                    'amenities' => ['Free WiFi', 'Air Conditioning', 'Private Bathroom'],
                ]);

                Room::create([
                    'property_id' => $property->id,
                    'name' => 'Family Suite',
                    'bed_type' => '1 King Bed + 1 Twin Bed',
                    'max_adults' => 4,
                    'max_children' => 2,
                    'size_sqm' => 46 + ($i * 3),
                    'price_per_night' => $basePrice + 45,
                    'total_inventory' => 3,
                    'amenities' => ['Free WiFi', 'Air Conditioning', 'Balcony', 'Mini Fridge'],
                ]);

                Review::create([
                    'user_id' => $guest->id,
                    'property_id' => $property->id,
                    'rating' => $guestRating,
                    'title' => "Great stay in {$t['city']}!",
                    'comment' => "Clean rooms, friendly staff, and a smooth check-in experience at {$title}.",
                ]);

                $counter++;
            }
        }
    }
}
