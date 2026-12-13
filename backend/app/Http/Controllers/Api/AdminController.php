<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Booking;
use App\Models\Property;
use App\Models\Room;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class AdminController extends Controller
{
    public function stats(): JsonResponse
    {
        return response()->json([
            'properties_count' => Property::count(),
            'rooms_count' => Room::count(),
            'bookings_count' => Booking::count(),
            'users_count' => User::count(),
            'confirmed_bookings_count' => Booking::where('status', 'confirmed')->count(),
            'total_revenue' => (float) Booking::where('status', '!=', 'cancelled')->sum('total_price'),
        ]);
    }

    public function properties(): JsonResponse
    {
        $properties = Property::with('rooms')
            ->orderByDesc('id')
            ->get();

        return response()->json($properties);
    }

    public function storeProperty(Request $request): JsonResponse
    {
        $data = $request->validate([
            'title' => 'required|string|max:160',
            'property_type' => 'required|string|max:60',
            'city' => 'required|string|max:100',
            'country' => 'required|string|max:100',
            'address' => 'required|string|max:255',
            'google_maps_url' => 'nullable|string|max:500',
            'distance_from_center_km' => 'nullable|numeric|min:0|max:200',
            'star_rating' => 'nullable|integer|min:1|max:5',
            'guest_rating' => 'nullable|numeric|min:0|max:10',
            'review_count' => 'nullable|integer|min:0',
            'description' => 'nullable|string',
            'amenities' => 'nullable|array',
            'images' => 'nullable|array',
            'free_cancellation' => 'nullable|boolean',
            'breakfast_included' => 'nullable|boolean',
            'is_featured' => 'nullable|boolean',
            'room_name' => 'nullable|string|max:120',
            'room_price_per_night' => 'nullable|numeric|min:1',
            'room_total_inventory' => 'nullable|integer|min:1|max:500',
            'room_max_adults' => 'nullable|integer|min:1|max:20',
            'room_bed_type' => 'nullable|string|max:100',
        ]);

        $hostId = $request->user()->id;
        $slug = Str::slug($data['title']) . '-' . Str::lower(Str::random(5));
        $mapsUrl = !empty($data['google_maps_url'])
            ? $data['google_maps_url']
            : 'https://www.google.com/maps/search/?api=1&query=' . urlencode("{$data['title']}, {$data['city']}, {$data['country']}");

        $defaultImages = [
            'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1200&q=80',
            'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=1200&q=80',
            'https://images.unsplash.com/photo-1571896349842-33c89424de2d?auto=format&fit=crop&w=1200&q=80',
        ];

        $property = Property::create([
            'host_id' => $hostId,
            'title' => $data['title'],
            'slug' => $slug,
            'property_type' => $data['property_type'],
            'city' => $data['city'],
            'country' => $data['country'],
            'address' => $data['address'],
            'google_maps_url' => $mapsUrl,
            'distance_from_center_km' => $data['distance_from_center_km'] ?? 1.5,
            'star_rating' => $data['star_rating'] ?? 4,
            'guest_rating' => $data['guest_rating'] ?? 8.8,
            'review_count' => $data['review_count'] ?? 10,
            'description' => $data['description'] ?? "Comfortable {$data['property_type']} in {$data['city']}, {$data['country']}.",
            'amenities' => $data['amenities'] ?? ['Free WiFi', 'Air Conditioning', 'Private Bathroom'],
            'images' => !empty($data['images']) ? $data['images'] : $defaultImages,
            'free_cancellation' => (bool) ($data['free_cancellation'] ?? true),
            'breakfast_included' => (bool) ($data['breakfast_included'] ?? false),
            'is_featured' => (bool) ($data['is_featured'] ?? false),
        ]);

        $inventory = (int) ($data['room_total_inventory'] ?? 6);
        Room::create([
            'property_id' => $property->id,
            'name' => $data['room_name'] ?? 'Deluxe Double Room',
            'bed_type' => $data['room_bed_type'] ?? '1 King Bed',
            'max_adults' => (int) ($data['room_max_adults'] ?? 2),
            'max_children' => 1,
            'size_sqm' => 32,
            'price_per_night' => $data['room_price_per_night'] ?? 65,
            'total_inventory' => $inventory,
            'total_rooms' => $inventory,
            'amenities' => ['Free WiFi', 'Air Conditioning', 'Private Bathroom'],
        ]);

        return response()->json($property->load('rooms'), 201);
    }

    public function updateProperty(Request $request, Property $property): JsonResponse
    {
        $data = $request->validate([
            'title' => 'sometimes|required|string|max:160',
            'property_type' => 'sometimes|required|string|max:60',
            'city' => 'sometimes|required|string|max:100',
            'country' => 'sometimes|required|string|max:100',
            'address' => 'sometimes|required|string|max:255',
            'google_maps_url' => 'nullable|string|max:500',
            'distance_from_center_km' => 'nullable|numeric|min:0|max:200',
            'star_rating' => 'nullable|integer|min:1|max:5',
            'guest_rating' => 'nullable|numeric|min:0|max:10',
            'description' => 'nullable|string',
            'amenities' => 'nullable|array',
            'images' => 'nullable|array',
            'free_cancellation' => 'nullable|boolean',
            'breakfast_included' => 'nullable|boolean',
            'is_featured' => 'nullable|boolean',
        ]);

        $property->update($data);

        return response()->json($property->fresh('rooms'));
    }

    public function destroyProperty(Property $property): JsonResponse
    {
        $property->rooms()->delete();
        $property->delete();

        return response()->json(['message' => 'Property deleted successfully.']);
    }

    public function storeRoom(Request $request, Property $property): JsonResponse
    {
        $data = $request->validate([
            'name' => 'required|string|max:120',
            'bed_type' => 'nullable|string|max:100',
            'max_adults' => 'required|integer|min:1|max:20',
            'max_children' => 'nullable|integer|min:0|max:20',
            'size_sqm' => 'nullable|integer|min:10|max:500',
            'price_per_night' => 'required|numeric|min:1',
            'total_inventory' => 'required|integer|min:1|max:500',
            'amenities' => 'nullable|array',
        ]);

        $room = Room::create([
            'property_id' => $property->id,
            'name' => $data['name'],
            'bed_type' => $data['bed_type'] ?? '1 King Bed',
            'max_adults' => $data['max_adults'],
            'max_children' => $data['max_children'] ?? 1,
            'size_sqm' => $data['size_sqm'] ?? 30,
            'price_per_night' => $data['price_per_night'],
            'total_inventory' => $data['total_inventory'],
            'total_rooms' => $data['total_inventory'],
            'amenities' => $data['amenities'] ?? ['Free WiFi', 'Air Conditioning', 'Private Bathroom'],
        ]);

        return response()->json($room, 201);
    }

    public function updateRoom(Request $request, Room $room): JsonResponse
    {
        $data = $request->validate([
            'name' => 'sometimes|required|string|max:120',
            'bed_type' => 'nullable|string|max:100',
            'max_adults' => 'sometimes|required|integer|min:1|max:20',
            'max_children' => 'nullable|integer|min:0|max:20',
            'size_sqm' => 'nullable|integer|min:10|max:500',
            'price_per_night' => 'sometimes|required|numeric|min:1',
            'total_inventory' => 'sometimes|required|integer|min:1|max:500',
            'amenities' => 'nullable|array',
        ]);

        if (isset($data['total_inventory']) && !isset($data['total_rooms'])) {
            $data['total_rooms'] = $data['total_inventory'];
        }

        $room->update($data);

        return response()->json($room->fresh());
    }

    public function destroyRoom(Room $room): JsonResponse
    {
        $room->delete();

        return response()->json(['message' => 'Room deleted successfully.']);
    }

    public function bookings(): JsonResponse
    {
        $bookings = Booking::with(['room.property', 'user:id,name,email,role'])
            ->orderByDesc('created_at')
            ->get();

        return response()->json($bookings);
    }

    public function users(): JsonResponse
    {
        $users = User::select('id', 'name', 'email', 'phone', 'role', 'created_at')
            ->orderByDesc('id')
            ->get();

        return response()->json($users);
    }

    public function updateUserRole(Request $request, User $user): JsonResponse
    {
        $data = $request->validate([
            'role' => 'required|in:guest,host,admin',
        ]);

        $user->update(['role' => $data['role']]);

        return response()->json($user);
    }
}