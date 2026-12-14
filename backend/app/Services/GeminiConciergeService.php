<?php

namespace App\Services;

use App\Models\Property;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use RuntimeException;

class GeminiConciergeService
{
    /**
     * Reference coordinates & vibe highlights for StayBook destination hubs.
     */
    private const CITY_COORDINATES = [
        'Siem Reap' => ['country' => 'Cambodia', 'lat' => 13.3633, 'lng' => 103.8564],
        'Phnom Penh' => ['country' => 'Cambodia', 'lat' => 11.5564, 'lng' => 104.9282],
        'Kampot' => ['country' => 'Cambodia', 'lat' => 10.5942, 'lng' => 104.1814],
        'Kep' => ['country' => 'Cambodia', 'lat' => 10.4829, 'lng' => 104.3167],
        'Sihanoukville' => ['country' => 'Cambodia', 'lat' => 10.6093, 'lng' => 103.5296],
        'Koh Kong' => ['country' => 'Cambodia', 'lat' => 11.6153, 'lng' => 102.9838],
        'Bali' => ['country' => 'Indonesia', 'lat' => -8.4095, 'lng' => 115.1889],
        'Tokyo' => ['country' => 'Japan', 'lat' => 35.6762, 'lng' => 139.6503],
        'Seoul' => ['country' => 'South Korea', 'lat' => 37.5665, 'lng' => 126.9780],
        'Shanghai' => ['country' => 'China', 'lat' => 31.2304, 'lng' => 121.4737],
    ];

    /**
     * Generate an AI concierge response backed by live StayBook inventory and Gemini.
     *
     * @param  array{message: string, history?: array<int, array{role: string, text: string}>, latitude?: float|null, longitude?: float|null}  $payload
     * @return array{reply: string, recommended_properties: array<int, array<string, mixed>>, nearby_places: array<int, array<string, string>>, follow_up_prompts: array<int, string>, location_context: array<string, mixed>|null}
     */
    public function chat(array $payload): array
    {
        $apiKey = (string) config('services.gemini.key');
        if ($apiKey === '') {
            throw new RuntimeException('GEMINI_API_KEY is not configured on the server.', 503);
        }

        $message = trim($payload['message']);
        $history = $payload['history'] ?? [];
        $lat = isset($payload['latitude']) ? (float) $payload['latitude'] : null;
        $lng = isset($payload['longitude']) ? (float) $payload['longitude'] : null;

        $allProperties = Property::with('rooms')->get();
        $locationContext = $this->resolveLocationContext($lat, $lng);
        $signals = $this->extractQuerySignals($message, $history, $allProperties);

        $candidates = $this->selectCandidateProperties($allProperties, $signals, $locationContext);
        $inventorySummary = $this->buildInventorySummary($allProperties);

        $rawResponse = $this->callGemini(
            $apiKey,
            $message,
            $history,
            $candidates,
            $inventorySummary,
            $locationContext
        );

        $parsed = $this->parseGeminiJson($rawResponse);
        $recommendedProperties = $this->hydrateRecommendedProperties(
            $parsed['recommended_slugs'] ?? [],
            $allProperties,
            $candidates
        );

        return [
            'reply' => $parsed['reply'] ?? 'Here are a few StayBook stays and nearby spots that match what you are looking for.',
            'recommended_properties' => $recommendedProperties,
            'nearby_places' => array_slice($parsed['nearby_places'] ?? [], 0, 4),
            'follow_up_prompts' => array_slice($parsed['follow_up_prompts'] ?? [], 0, 3),
            'location_context' => $locationContext,
        ];
    }

    /**
     * Resolve nearest destination hub when browser coordinates are supplied.
     */
    private function resolveLocationContext(?float $lat, ?float $lng): ?array
    {
        if ($lat === null || $lng === null) {
            return null;
        }

        $ranked = [];
        foreach (self::CITY_COORDINATES as $city => $coords) {
            $ranked[] = [
                'city' => $city,
                'country' => $coords['country'],
                'distance_km' => round($this->haversineKm($lat, $lng, $coords['lat'], $coords['lng']), 1),
            ];
        }

        usort($ranked, fn ($a, $b) => $a['distance_km'] <=> $b['distance_km']);
        $nearest = $ranked[0];

        return [
            'latitude' => round($lat, 5),
            'longitude' => round($lng, 5),
            'nearest_city' => $nearest['city'],
            'nearest_country' => $nearest['country'],
            'distance_km' => $nearest['distance_km'],
            'nearby_cities' => array_slice($ranked, 0, 3),
        ];
    }

    /**
     * Extract destination, budget, type, and vibe keywords from user message + recent history.
     */
    private function extractQuerySignals(string $message, array $history, Collection $allProperties): array
    {
        $combinedText = strtolower($message);
        foreach (array_slice($history, -4) as $turn) {
            $combinedText .= ' ' . strtolower((string) ($turn['text'] ?? ''));
        }

        $cities = $allProperties->pluck('city')->unique()->values()->all();
        $countries = $allProperties->pluck('country')->unique()->values()->all();

        $matchedCities = array_values(array_filter($cities, fn ($c) => str_contains($combinedText, strtolower($c))));
        $matchedCountries = array_values(array_filter($countries, fn ($c) => str_contains($combinedText, strtolower($c))));

        $maxBudget = null;
        if (preg_match('/(?:under|below|less than|max|budget|around)\s*\$?\s*(\d{2,4})/i', $message, $m)) {
            $maxBudget = (float) $m[1];
        } elseif (preg_match('/\$\s*(\d{2,4})/', $message, $m)) {
            $maxBudget = (float) $m[1];
        }

        $types = ['hotel', 'resort', 'villa', 'apartment', 'hostel'];
        $matchedTypes = array_values(array_filter($types, fn ($t) => str_contains($combinedText, $t)));

        $keywords = [];
        $vibeVocabulary = [
            'pool', 'spa', 'wellness', 'breakfast', 'wifi', 'balcony', 'garden',
            'ocean', 'beach', 'river', 'riverside', 'gym', 'fitness', 'shuttle',
            'bicycle', 'family', 'couple', 'romantic', 'nightlife', 'quiet',
            'luxury', 'cheap', 'budget', 'eco', 'boutique', 'heritage', 'temple',
        ];
        foreach ($vibeVocabulary as $word) {
            if (str_contains($combinedText, $word)) {
                $keywords[] = $word;
            }
        }

        return [
            'cities' => $matchedCities,
            'countries' => $matchedCountries,
            'max_budget' => $maxBudget,
            'types' => $matchedTypes,
            'keywords' => $keywords,
            'wants_nearby' => (bool) preg_match('/near\s*me|nearby|around\s*me|closest|where\s*i\s*am/i', $message),
        ];
    }

    /**
     * Rank and select up to 24 most relevant StayBook properties for the Gemini prompt context.
     */
    private function selectCandidateProperties(Collection $allProperties, array $signals, ?array $locationContext): Collection
    {
        if ($allProperties->isEmpty()) {
            return collect();
        }

        $nearestCityNames = $locationContext
            ? collect($locationContext['nearby_cities'])->pluck('city')->all()
            : [];

        $scored = $allProperties->map(function (Property $property) use ($signals, $locationContext, $nearestCityNames) {
            $score = (float) $property->guest_rating;
            if ($property->is_featured) {
                $score += 2.5;
            }

            $minPrice = (float) ($property->rooms->min('price_per_night') ?? 9999);

            if (!empty($signals['cities']) && in_array($property->city, $signals['cities'], true)) {
                $score += 60;
            } elseif (!empty($signals['countries']) && in_array($property->country, $signals['countries'], true)) {
                $score += 30;
            } elseif ($locationContext && ($signals['wants_nearby'] || empty($signals['cities']))) {
                $cityRank = array_search($property->city, $nearestCityNames, true);
                if ($cityRank === 0) {
                    $score += 55;
                } elseif ($cityRank === 1) {
                    $score += 35;
                } elseif ($cityRank === 2) {
                    $score += 20;
                }
            }

            if (!empty($signals['types']) && in_array($property->property_type, $signals['types'], true)) {
                $score += 18;
            }

            if ($signals['max_budget'] !== null) {
                $score += $minPrice <= $signals['max_budget'] ? 25 : -25;
            }

            if (in_array('budget', $signals['keywords'], true) || in_array('cheap', $signals['keywords'], true)) {
                $score += max(0, (150 - $minPrice) / 10);
            }
            if (in_array('luxury', $signals['keywords'], true)) {
                $score += ($property->star_rating * 3) + ($minPrice >= 140 ? 10 : 0);
            }
            if (in_array('breakfast', $signals['keywords'], true) && $property->breakfast_included) {
                $score += 15;
            }

            $haystack = strtolower(
                $property->title . ' ' . $property->description . ' ' . implode(' ', $property->amenities ?? [])
            );
            foreach ($signals['keywords'] as $kw) {
                if (str_contains($haystack, $kw)) {
                    $score += 8;
                }
            }

            return ['property' => $property, 'score' => $score];
        })->sortByDesc('score');

        // Ensure multi-city diversity when no specific city/GPS focus was requested
        if (empty($signals['cities']) && empty($signals['countries']) && !$locationContext) {
            $diverse = collect();
            foreach ($scored->groupBy(fn ($item) => $item['property']->city) as $cityGroup) {
                $diverse = $diverse->merge($cityGroup->take(3));
            }
            return $diverse->sortByDesc('score')->take(24)->pluck('property')->values();
        }

        return $scored->take(24)->pluck('property')->values();
    }

    /**
     * Build a compact city-level price and count overview across all StayBook destinations.
     */
    private function buildInventorySummary(Collection $allProperties): array
    {
        return $allProperties
            ->groupBy('city')
            ->map(function (Collection $group, string $city) {
                $prices = $group->flatMap(fn (Property $p) => $p->rooms->pluck('price_per_night'));
                return [
                    'city' => $city,
                    'country' => $group->first()->country,
                    'properties_count' => $group->count(),
                    'min_nightly_usd' => $prices->isNotEmpty() ? round((float) $prices->min(), 0) : null,
                    'max_nightly_usd' => $prices->isNotEmpty() ? round((float) $prices->max(), 0) : null,
                ];
            })
            ->values()
            ->all();
    }

    /**
     * Call Google Gemini generateContent endpoint with structured JSON output.
     */
    private function callGemini(
        string $apiKey,
        string $message,
        array $history,
        Collection $candidates,
        array $inventorySummary,
        ?array $locationContext
    ): string {
        $model = (string) config('services.gemini.model', 'gemini-2.5-flash');
        $baseUrl = rtrim((string) config('services.gemini.base_url', 'https://generativelanguage.googleapis.com/v1beta'), '/');
        $endpoint = "{$baseUrl}/models/{$model}:generateContent?key={$apiKey}";

        $inventoryPayload = $candidates->map(function (Property $p) {
            $rooms = $p->rooms->map(fn ($r) => [
                'name' => $r->name,
                'price_per_night' => (float) $r->price_per_night,
                'max_guests' => (int) ($r->max_adults + $r->max_children),
            ])->values()->all();

            return [
                'slug' => $p->slug,
                'title' => $p->title,
                'type' => $p->property_type,
                'city' => $p->city,
                'country' => $p->country,
                'address' => $p->address,
                'distance_from_center_km' => $p->distance_from_center_km,
                'star_rating' => $p->star_rating,
                'guest_rating' => $p->guest_rating,
                'starting_price_usd' => $p->rooms->min('price_per_night') ? (float) $p->rooms->min('price_per_night') : null,
                'free_cancellation' => $p->free_cancellation,
                'breakfast_included' => $p->breakfast_included,
                'amenities' => $p->amenities ?? [],
                'rooms' => $rooms,
            ];
        })->values()->all();

        $systemInstruction = implode("\n", [
            'You are SB AI support, a warm, knowledgeable hotel and local-vibe travel assistant for StayBook.',
            'Your job is to help users find:',
            '1) Nearby hotels/stays from LIVE_INVENTORY matching where they are (using USER_GPS_CONTEXT if provided, or the city/country they mention).',
            '2) Nearby places they can enjoy around that area (cafes, nightlife, beaches, markets, temples, scenic viewpoints, dining streets) that fit the VIBE they want (e.g., chill, romantic, lively nightlife, cultural heritage, family-friendly, eco-nature, luxury).',
            '3) Clear price recommendations (nightly rates, budget vs value vs luxury room options) using ONLY real properties, slugs, and prices from LIVE_INVENTORY.',
            'Rules:',
            '- Never invent fake hotel names, slugs, or prices that are not in LIVE_INVENTORY.',
            '- If USER_GPS_CONTEXT shows the user is far from all StayBook cities (e.g. >150 km), mention the closest StayBook destination and also ask or suggest which StayBook city they plan to visit.',
            '- Keep "reply" friendly, well-structured, and concise (around 80-160 words).',
            '- Always respond in valid JSON with this exact schema:',
            '{"reply":"string","recommended_slugs":["slug-from-inventory"],"nearby_places":[{"name":"string","vibe":"string","distance_hint":"string"}],"follow_up_prompts":["string"]}',
            '- Select 2 to 4 best-matching slugs in "recommended_slugs" (or [] if purely greeting/general question).',
            '- Include 2 to 4 relevant "nearby_places" with their vibe and distance hint when discussing a destination.',
            '- Include 2 short "follow_up_prompts" the user might ask next.',
        ]);

        $contents = [];
        foreach (array_slice($history, -8) as $turn) {
            $role = ($turn['role'] ?? 'user') === 'user' ? 'user' : 'model';
            $text = trim((string) ($turn['text'] ?? ''));
            if ($text !== '') {
                $contents[] = [
                    'role' => $role,
                    'parts' => [['text' => $text]],
                ];
            }
        }

        $contextBlock = json_encode([
            'USER_GPS_CONTEXT' => $locationContext,
            'DESTINATION_SUMMARY' => $inventorySummary,
            'LIVE_INVENTORY' => $inventoryPayload,
        ], JSON_UNESCAPED_SLASHES);

        $contents[] = [
            'role' => 'user',
            'parts' => [[
                'text' => "USER_MESSAGE: {$message}\n\nSTAYBOOK_CONTEXT:\n{$contextBlock}",
            ]],
        ];

        $response = Http::timeout(25)
            ->acceptJson()
            ->post($endpoint, [
                'systemInstruction' => [
                    'parts' => [['text' => $systemInstruction]],
                ],
                'contents' => $contents,
                'generationConfig' => [
                    'temperature' => 0.6,
                    'maxOutputTokens' => 1200,
                    'responseMimeType' => 'application/json',
                ],
            ]);

        if (!$response->successful()) {
            Log::warning('Gemini API request failed', [
                'status' => $response->status(),
                'body' => $response->body(),
            ]);

            $errorMessage = $response->json('error.message') ?? 'Gemini AI service is temporarily unavailable.';
            throw new RuntimeException($errorMessage, $response->status() === 429 ? 429 : 502);
        }

        $text = $response->json('candidates.0.content.parts.0.text');
        if (!is_string($text) || trim($text) === '') {
            throw new RuntimeException('Gemini AI returned an empty response.', 502);
        }

        return $text;
    }

    /**
     * Safely parse JSON output from Gemini, stripping markdown fences if present.
     */
    private function parseGeminiJson(string $rawText): array
    {
        $cleaned = trim($rawText);
        if (preg_match('/```(?:json)?\s*(\{.*\})\s*```/s', $cleaned, $matches)) {
            $cleaned = $matches[1];
        }

        $decoded = json_decode($cleaned, true);
        if (is_array($decoded) && isset($decoded['reply'])) {
            return $decoded;
        }

        return [
            'reply' => $rawText,
            'recommended_slugs' => [],
            'nearby_places' => [],
            'follow_up_prompts' => [],
        ];
    }

    /**
     * Hydrate recommended StayBook properties from verified slugs.
     */
    private function hydrateRecommendedProperties(array $slugs, Collection $allProperties, Collection $candidates): array
    {
        $bySlug = $allProperties->keyBy('slug');
        $selected = collect();

        foreach ($slugs as $slug) {
            if (is_string($slug) && $bySlug->has($slug)) {
                $selected->push($bySlug->get($slug));
            }
        }

        // If Gemini suggested none or invalid slugs while candidates exist, stay honest if empty,
        // unless slugs were partially valid.
        return $selected->unique('id')->take(4)->map(function (Property $property) {
            $minPrice = $property->rooms->min('price_per_night');

            return [
                'id' => $property->id,
                'title' => $property->title,
                'slug' => $property->slug,
                'property_type' => $property->property_type,
                'city' => $property->city,
                'country' => $property->country,
                'address' => $property->address,
                'distance_from_center_km' => $property->distance_from_center_km,
                'star_rating' => $property->star_rating,
                'guest_rating' => $property->guest_rating,
                'review_count' => $property->review_count,
                'free_cancellation' => $property->free_cancellation,
                'breakfast_included' => $property->breakfast_included,
                'amenities' => $property->amenities ?? [],
                'image' => $property->images[0] ?? null,
                'starting_price' => $minPrice ? (float) $minPrice : 0,
                'google_maps_url' => $property->google_maps_url,
            ];
        })->values()->all();
    }

    /**
     * Calculate great-circle distance in kilometers between two lat/lng coordinates.
     */
    private function haversineKm(float $lat1, float $lng1, float $lat2, float $lng2): float
    {
        $earthRadiusKm = 6371.0;
        $dLat = deg2rad($lat2 - $lat1);
        $dLng = deg2rad($lng2 - $lng1);
        $a = sin($dLat / 2) ** 2
            + cos(deg2rad($lat1)) * cos(deg2rad($lat2)) * sin($dLng / 2) ** 2;

        return 2 * $earthRadiusKm * asin(min(1.0, sqrt($a)));
    }
}
