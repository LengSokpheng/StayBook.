<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::create('properties', function (Blueprint $table) {
            $table->id();
            $table->foreignId('host_id')->constrained('users')->cascadeOnDelete();
            $table->string('title');
            $table->string('slug')->unique();
            $table->enum('property_type', ['hotel', 'apartment', 'resort', 'villa', 'hostel'])->default('hotel');
            $table->string('city');
            $table->string('country');
            $table->string('address');
            $table->decimal('distance_from_center_km', 5, 2)->default(1.0);
            $table->unsignedTinyInteger('star_rating')->default(4);
            $table->decimal('guest_rating', 3, 1)->default(8.5);
            $table->unsignedInteger('review_count')->default(0);
            $table->text('description');
            $table->json('amenities')->nullable();
            $table->json('images')->nullable();
            $table->boolean('free_cancellation')->default(true);
            $table->boolean('breakfast_included')->default(false);
            $table->boolean('is_featured')->default(false);
            $table->timestamps();

            $table->index(['city', 'property_type']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('properties');
    }
};
