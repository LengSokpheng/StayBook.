<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Booking;
use App\Models\Room;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Str;

class BookingController extends Controller
{
    public function index(Request $request)
    {
        $bookings = Booking::with(['room.property'])
            ->where('user_id', $request->user()->id)
            ->orderByDesc('created_at')
            ->get();

        return response()->json($bookings);
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'room_id' => 'required|exists:rooms,id',
            'check_in' => 'required|date|after_or_equal:today',
            'check_out' => 'required|date|after:check_in',
            'adults' => 'required|integer|min:1|max:10',
            'children' => 'nullable|integer|min:0|max:10',
            'rooms_count' => 'required|integer|min:1|max:10',
            'guest_name' => 'required|string|max:120',
            'guest_email' => 'required|email|max:150',
            'special_requests' => 'nullable|string|max:500',
            'payment_method' => 'nullable|in:pay_at_property,visa_card,paypal',
            'card_last_four' => 'nullable|string|size:4',
        ]);

        $room = Room::with('property')->findOrFail($data['room_id']);
        $checkIn = Carbon::parse($data['check_in']);
        $checkOut = Carbon::parse($data['check_out']);

        $alreadyBooked = Booking::where('room_id', $room->id)
            ->where('status', 'confirmed')
            ->where(function ($q) use ($checkIn, $checkOut) {
                $q->where('check_in', '<', $checkOut)
                  ->where('check_out', '>', $checkIn);
            })
            ->sum('rooms_count');

        $inventory = (int) ($room->total_inventory ?? $room->total_rooms ?? 5);
        $available = max(0, $inventory - (int) $alreadyBooked);
        if ($available < $data['rooms_count']) {
            return response()->json([
                'message' => "Only {$available} room(s) left for these dates.",
            ], 422);
        }

        $nights = max(1, $checkIn->diffInDays($checkOut));
        $totalPrice = $nights * $room->price_per_night * $data['rooms_count'];

        $paymentMethod = $data['payment_method'] ?? 'pay_at_property';
        $isPaidNow = in_array($paymentMethod, ['visa_card', 'paypal'], true);
        $code = 'SB-' . strtoupper(Str::random(8));

        $payload = [
            'user_id' => $request->user()->id,
            'property_id' => $room->property_id,
            'room_id' => $room->id,
            'check_in' => $checkIn->toDateString(),
            'check_out' => $checkOut->toDateString(),
            'adults' => $data['adults'],
            'children' => $data['children'] ?? 0,
            'rooms_count' => $data['rooms_count'],
            'total_price' => $totalPrice,
            'status' => 'confirmed',
            'guest_name' => $data['guest_name'],
            'guest_email' => $data['guest_email'],
            'special_requests' => $data['special_requests'] ?? null,
        ];

        if (Schema::hasColumn('bookings', 'booking_code')) {
            $payload['booking_code'] = $code;
        }
        $payload['booking_reference'] = $code;
        if (Schema::hasColumn('bookings', 'payment_method')) {
            $payload['payment_method'] = $paymentMethod;
        }
        if (Schema::hasColumn('bookings', 'payment_status')) {
            $payload['payment_status'] = $isPaidNow ? 'paid' : 'pay_at_property';
        }
        if (Schema::hasColumn('bookings', 'card_last_four')) {
            $payload['card_last_four'] = $paymentMethod === 'visa_card' ? ($data['card_last_four'] ?? null) : null;
        }

        $booking = Booking::create($payload);

        return response()->json($booking->load('room.property'), 201);
    }

    public function pay(Request $request, Booking $booking)
    {
        if ($booking->user_id !== $request->user()->id) {
            return response()->json(['message' => 'Unauthorized'], 403);
        }

        if ($booking->status === 'cancelled') {
            return response()->json(['message' => 'Cannot pay for a cancelled booking.'], 422);
        }

        $data = $request->validate([
            'payment_method' => 'required|in:visa_card,paypal,pay_at_property',
            'card_last_four' => 'nullable|string|size:4',
        ]);

        $isPaidOnline = in_array($data['payment_method'], ['visa_card', 'paypal'], true);
        $updateData = [];

        if (Schema::hasColumn('bookings', 'payment_method')) {
            $updateData['payment_method'] = $data['payment_method'];
        }
        if (Schema::hasColumn('bookings', 'payment_status')) {
            $updateData['payment_status'] = $isPaidOnline ? 'paid' : 'pay_at_property';
        }
        if (Schema::hasColumn('bookings', 'card_last_four')) {
            $updateData['card_last_four'] = $data['payment_method'] === 'visa_card' ? ($data['card_last_four'] ?? null) : null;
        }

        if (!empty($updateData)) {
            $booking->update($updateData);
        }

        return response()->json($booking->fresh('room.property'));
    }

    public function cancel(Request $request, Booking $booking)
    {
        if ($booking->user_id !== $request->user()->id && !$request->user()->isAdmin()) {
            return response()->json(['message' => 'Unauthorized'], 403);
        }

        $updateData = ['status' => 'cancelled'];
        if (Schema::hasColumn('bookings', 'payment_status')) {
            $updateData['payment_status'] = $booking->payment_status === 'paid' ? 'refunded' : 'cancelled';
        }

        $booking->update($updateData);

        return response()->json($booking->load('room.property'));
    }
}