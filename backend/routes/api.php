<?php

use App\Http\Controllers\Api\AdminController;
use App\Http\Controllers\Api\AiChatController;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\BookingController;
use App\Http\Controllers\Api\PropertyController;
use Illuminate\Support\Facades\Route;

// Public endpoints
Route::post('/register', [AuthController::class, 'register']);
Route::post('/login', [AuthController::class, 'login']);

Route::get('/properties', [PropertyController::class, 'index']);
Route::get('/properties/featured', [PropertyController::class, 'featured']);
Route::get('/properties/{slug}', [PropertyController::class, 'show']);

Route::post('/ai/chat', [AiChatController::class, 'chat']);

// Authenticated user endpoints
Route::middleware('auth:sanctum')->group(function () {
    Route::get('/me', [AuthController::class, 'me']);
    Route::post('/logout', [AuthController::class, 'logout']);

    Route::get('/bookings', [BookingController::class, 'index']);
    Route::post('/bookings', [BookingController::class, 'store']);
    Route::post('/bookings/{booking}/pay', [BookingController::class, 'pay']);
    Route::patch('/bookings/{booking}/cancel', [BookingController::class, 'cancel']);

    // Admin CRUD endpoints
    Route::middleware('admin')->prefix('admin')->group(function () {
        Route::get('/stats', [AdminController::class, 'stats']);

        Route::get('/properties', [AdminController::class, 'properties']);
        Route::post('/properties', [AdminController::class, 'storeProperty']);
        Route::put('/properties/{property}', [AdminController::class, 'updateProperty']);
        Route::delete('/properties/{property}', [AdminController::class, 'destroyProperty']);

        Route::post('/properties/{property}/rooms', [AdminController::class, 'storeRoom']);
        Route::put('/rooms/{room}', [AdminController::class, 'updateRoom']);
        Route::delete('/rooms/{room}', [AdminController::class, 'destroyRoom']);

        Route::get('/bookings', [AdminController::class, 'bookings']);
        Route::get('/users', [AdminController::class, 'users']);
        Route::patch('/users/{user}/role', [AdminController::class, 'updateUserRole']);
    });
});