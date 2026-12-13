<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Booking extends Model
{
    use HasFactory;

    protected $fillable = [
        'booking_code',
        'booking_reference',
        'user_id',
        'property_id',
        'room_id',
        'check_in',
        'check_out',
        'adults',
        'children',
        'rooms_count',
        'total_price',
        'status',
        'payment_method',
        'payment_status',
        'card_last_four',
        'guest_name',
        'guest_email',
        'special_requests',
    ];

    protected $casts = [
        'check_in' => 'date:Y-m-d',
        'check_out' => 'date:Y-m-d',
        'total_price' => 'decimal:2',
    ];

    public function user()
    {
        return $this->belongsTo(User::class);
    }

    public function room()
    {
        return $this->belongsTo(Room::class);
    }
}