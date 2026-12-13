<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Property;
use Carbon\Carbon;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class PropertyController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $query = Property::with(['rooms']);

        // Live search across destination (city, country, address/province, title)
        if ($request->filled('destination')) {
            $term = trim((string) $request->input('destination'));
            $query->where(function ($q) use ($term) {
                $q->where('city', 'like', "%{$term}%")
                  ->orWhere('country', 'like', "%{$term}%")
                  ->orWhere('address', 'like', "%{$term}%")
                  ->orWhere('title', 'like', "%{$term}%");
            });
        }

        if ($request->filled('country')) {
            $query->where('country', $request->input('country'));
        }

        if ($request->filled('city')) {
            $query->where('city', $request->input('city'));
        }

        if ($request->filled('type')) {
            $query->where('property_type', $request->input('type'));
        }

        if ($request->boolean('free_cancellation')) {
            $query->where('free_cancellation', true);
        }

        if ($request->boolean('breakfast_included')) {
            $query->where('breakfast_included', true);
        }

        if ($request->filled('max_price')) {
            $maxPrice = (float) $request->input('max_price');
            $query->whereHas('rooms', function ($q) use ($maxPrice) {
                $q->where('price_per_night', '<=', $maxPrice);
            });
        }

        if ($request->filled('min_rating')) {
            $query->where('guest_rating', '>=', (float) $request->input('min_rating'));
        }

        $sort = $request->input('sort', 'recommended');
        if ($sort === 'rating_desc') {
            $query->orderByDesc('guest_rating');
        } elseif ($sort === 'price_asc') {
            $query->withMin('rooms', 'price_per_night')->orderBy('rooms_min_price_per_night');
        } elseif ($sort === 'price_desc') {
            $query->withMin('rooms', 'price_per_night')->orderByDesc('rooms_min_price_per_night');
        } else {
            $query->orderByDesc('is_featured')->orderByDesc('guest_rating');
        }

        $perPage = min(50, max(1, (int) $request->input('per_page', 15)));
        $paginated = $query->paginate($perPage);

        $paginated->getCollection()->transform(function (Property $property) {
            $minPrice = $property->rooms->min('price_per_night');
            $property->starting_price = $minPrice ? (float) $minPrice : 0;
            return $property;
        });

        return response()->json($paginated);
    }

    public function featured(): JsonResponse
    {
        $properties = Property::with('rooms')
            ->where('is_featured', true)
            ->orderByDesc('guest_rating')
            ->limit(8)
            ->get()
            ->map(function (Property $property) {
                $property->starting_price = (float) ($property->rooms->min('price_per_night') ?? 0);
                return $property;
            });

        $destinations = Property::selectRaw('city, country, COUNT(*) as properties_count, MIN(images) as sample_images')
            ->groupBy('city', 'country')
            ->orderByDesc('properties_count')
            ->get();

        return response()->json([
            'featured_properties' => $properties,
            'popular_destinations' => $destinations,
        ]);
    }

    public function show(Request $request, string $slug): JsonResponse
    {
        $property = Property::with(['rooms', 'reviews.user:id,name', 'host:id,name'])
            ->where('slug', $slug)
            ->firstOrFail();

        $checkIn = $request->input('check_in');
        $checkOut = $request->input('check_out');

        $property->rooms->transform(function ($room) use ($checkIn, $checkOut) {
            $bookedRooms = 0;

            if ($checkIn && $checkOut) {
                $start = Carbon::parse($checkIn)->toDateString();
                $end = Carbon::parse($checkOut)->toDateString();

                $bookedRooms = $room->bookings()
                    ->where('status', '!=', 'cancelled')
                    ->where('check_in', '<', $end)
                    ->where('check_out', '>', $start)
                    ->sum('rooms_count');
            }

            $room->available_rooms = max(0, $room->total_inventory - (int) $bookedRooms);
            return $room;
        });

        return response()->json($property);
    }
}
