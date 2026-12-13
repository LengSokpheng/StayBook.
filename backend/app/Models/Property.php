<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Property extends Model
{
    use HasFactory;

    protected $fillable = [
        'host_id',
        'title',
        'slug',
        'property_type',
        'city',
        'country',
        'address',
        'google_maps_url',
        'distance_from_center_km',
        'star_rating',
        'guest_rating',
        'review_count',
        'description',
        'amenities',
        'images',
        'free_cancellation',
        'breakfast_included',
        'is_featured',
    ];

    protected function casts(): array
    {
        return [
            'amenities' => 'array',
            'images' => 'array',
            'free_cancellation' => 'boolean',
            'breakfast_included' => 'boolean',
            'is_featured' => 'boolean',
            'distance_from_center_km' => 'float',
            'guest_rating' => 'float',
        ];
    }

    public function host(): BelongsTo
    {
        return $this->belongsTo(User::class, 'host_id');
    }

    public function rooms(): HasMany
    {
        return $this->hasMany(Room::class);
    }

    public function reviews(): HasMany
    {
        return $this->hasMany(Review::class)->latest();
    }

    public function bookings(): HasMany
    {
        return $this->hasMany(Booking::class);
    }
}
