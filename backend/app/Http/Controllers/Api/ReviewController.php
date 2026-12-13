<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Property;
use App\Models\Review;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ReviewController extends Controller
{
    public function store(Request $request, int $propertyId): JsonResponse
    {
        $property = Property::findOrFail($propertyId);

        $validated = $request->validate([
            'rating' => ['required', 'numeric', 'min:1', 'max:10'],
            'title' => ['required', 'string', 'max:150'],
            'comment' => ['required', 'string', 'max:2000'],
        ]);

        $review = Review::create([
            'user_id' => $request->user()->id,
            'property_id' => $property->id,
            'rating' => $validated['rating'],
            'title' => $validated['title'],
            'comment' => $validated['comment'],
        ]);

        $avgRating = round($property->reviews()->avg('rating'), 1);
        $count = $property->reviews()->count();

        $property->update([
            'guest_rating' => $avgRating,
            'review_count' => $count,
        ]);

        return response()->json($review->load('user'), 201);
    }
}
