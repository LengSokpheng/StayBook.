<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Services\GeminiConciergeService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Throwable;

class AiChatController extends Controller
{
    public function __construct(private readonly GeminiConciergeService $concierge)
    {
    }

    /**
     * Handle AI concierge chat requests powered by Google Gemini.
     */
    public function chat(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'message' => 'required|string|max:1000',
            'history' => 'nullable|array|max:12',
            'history.*.role' => 'required_with:history|string|in:user,assistant,model',
            'history.*.text' => 'required_with:history|string|max:2000',
            'latitude' => 'nullable|numeric|between:-90,90',
            'longitude' => 'nullable|numeric|between:-180,180',
        ]);

        try {
            $result = $this->concierge->chat($validated);
            return response()->json($result);
        } catch (Throwable $e) {
            $status = in_array((int) $e->getCode(), [429, 502, 503], true) ? (int) $e->getCode() : 500;

            return response()->json([
                'message' => $e->getMessage() ?: 'Unable to reach AI concierge right now.',
            ], $status);
        }
    }
}
