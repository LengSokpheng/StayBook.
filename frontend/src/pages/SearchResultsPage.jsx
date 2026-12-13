import React, { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  ChevronLeft,
  ChevronRight,
  Filter,
  MapPin,
  RotateCcw,
  Search,
  Sparkles,
  Star,
  X,
} from 'lucide-react';
import api from '../services/api';

const COUNTRIES_AND_CITIES = {
  Cambodia: ['Siem Reap', 'Phnom Penh', 'Kampot', 'Kep', 'Sihanoukville', 'Koh Kong'],
  Indonesia: ['Bali'],
  Japan: ['Tokyo'],
  'South Korea': ['Seoul'],
  China: ['Shanghai'],
};

export default function SearchResultsPage() {
  const [searchParams, setSearchParams] = useSearchParams();

  const [destination, setDestination] = useState(searchParams.get('destination') || '');
  const [selectedCountry, setSelectedCountry] = useState(searchParams.get('country') || '');
  const [selectedCity, setSelectedCity] = useState(searchParams.get('city') || '');
  const [propertyType, setPropertyType] = useState(searchParams.get('type') || '');
  const [maxPrice, setMaxPrice] = useState(Number(searchParams.get('max_price') || 1000));
  const [minRating, setMinRating] = useState(searchParams.get('min_rating') || '');
  const [freeCancellation, setFreeCancellation] = useState(searchParams.get('free_cancellation') === '1');
  const [breakfastIncluded, setBreakfastIncluded] = useState(searchParams.get('breakfast_included') === '1');
  const [sort, setSort] = useState(searchParams.get('sort') || 'recommended');
  const [page, setPage] = useState(Number(searchParams.get('page') || 1));

  const [paginatedData, setPaginatedData] = useState({
    data: [],
    current_page: 1,
    last_page: 1,
    total: 0,
    from: 0,
    to: 0,
    per_page: 15,
  });
  const [loading, setLoading] = useState(true);

  const availableCities = useMemo(() => {
    if (selectedCountry && COUNTRIES_AND_CITIES[selectedCountry]) {
      return COUNTRIES_AND_CITIES[selectedCountry];
    }
    return Object.values(COUNTRIES_AND_CITIES).flat();
  }, [selectedCountry]);

  // Live debounced fetch whenever search text, country, city/province, filter, sort, or page changes
  useEffect(() => {
    const timer = setTimeout(() => {
      setLoading(true);
      const params = {
        page,
        per_page: 15,
        sort,
      };
      if (destination.trim()) params.destination = destination.trim();
      if (selectedCountry) params.country = selectedCountry;
      if (selectedCity) params.city = selectedCity;
      if (propertyType) params.type = propertyType;
      if (maxPrice < 1000) params.max_price = maxPrice;
      if (minRating) params.min_rating = minRating;
      if (freeCancellation) params.free_cancellation = 1;
      if (breakfastIncluded) params.breakfast_included = 1;

      setSearchParams(params, { replace: true });

      api
        .get('/properties', { params })
        .then((res) => setPaginatedData(res.data))
        .finally(() => setLoading(false));
    }, 220);

    return () => clearTimeout(timer);
  }, [
    destination,
    selectedCountry,
    selectedCity,
    propertyType,
    maxPrice,
    minRating,
    freeCancellation,
    breakfastIncluded,
    sort,
    page,
  ]);

  const resetAllFilters = () => {
    setDestination('');
    setSelectedCountry('');
    setSelectedCity('');
    setPropertyType('');
    setMaxPrice(1000);
    setMinRating('');
    setFreeCancellation(false);
    setBreakfastIncluded(false);
    setSort('recommended');
    setPage(1);
  };

  const hasActiveFilters =
    destination ||
    selectedCountry ||
    selectedCity ||
    propertyType ||
    maxPrice < 1000 ||
    minRating ||
    freeCancellation ||
    breakfastIncluded;

  const scoreLabel = (score) => {
    if (score >= 9.0) return 'Superb';
    if (score >= 8.5) return 'Fabulous';
    if (score >= 8.0) return 'Very Good';
    return 'Good';
  };

  const goToPage = (targetPage) => {
    if (targetPage < 1 || targetPage > paginatedData.last_page) return;
    setPage(targetPage);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Compact Hero + Live Search Header */}
      <section className="bg-gradient-to-r from-brand-navy via-blue-900 to-brand-blue text-white pt-6 pb-8 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-2 mb-4">
            <div>
              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
                Find your next stay across Asia
              </h1>
              <p className="text-blue-100 text-sm mt-0.5">
                Live search by country, city/province, or property — instant results with no page reload
              </p>
            </div>
            <Link
              to="/explore"
              className="text-xs font-semibold text-brand-yellow hover:underline inline-flex items-center gap-1"
            >
              <Sparkles className="w-3.5 h-3.5" /> Browse Trending Destinations →
            </Link>
          </div>

          {/* Live Search Bar */}
          <div className="bg-brand-yellow p-1.5 rounded-xl shadow-lg grid grid-cols-1 md:grid-cols-12 gap-1.5 text-gray-900">
            <div className="md:col-span-5 bg-white rounded-lg px-3.5 py-2.5 flex items-center gap-2.5">
              <Search className="w-4 h-4 text-brand-blue shrink-0" />
              <input
                type="text"
                value={destination}
                onChange={(e) => {
                  setDestination(e.target.value);
                  setPage(1);
                }}
                placeholder="Live search city, province, country, or stay..."
                className="w-full text-sm focus:outline-none"
              />
              {destination && (
                <button
                  type="button"
                  onClick={() => {
                    setDestination('');
                    setPage(1);
                  }}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            <div className="md:col-span-3 bg-white rounded-lg px-3 py-2 flex flex-col justify-center">
              <label className="text-[10px] font-bold uppercase text-gray-400 leading-none">
                Country
              </label>
              <select
                value={selectedCountry}
                onChange={(e) => {
                  setSelectedCountry(e.target.value);
                  setSelectedCity('');
                  setPage(1);
                }}
                className="w-full text-sm font-medium bg-transparent focus:outline-none mt-0.5"
              >
                <option value="">All Countries</option>
                {Object.keys(COUNTRIES_AND_CITIES).map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-4 bg-white rounded-lg px-3 py-2 flex flex-col justify-center">
              <label className="text-[10px] font-bold uppercase text-gray-400 leading-none">
                City / Province
              </label>
              <select
                value={selectedCity}
                onChange={(e) => {
                  setSelectedCity(e.target.value);
                  setPage(1);
                }}
                className="w-full text-sm font-medium bg-transparent focus:outline-none mt-0.5"
              >
                <option value="">
                  {selectedCountry ? `All in ${selectedCountry}` : 'All Cities & Provinces'}
                </option>
                {availableCities.map((city) => (
                  <option key={city} value={city}>
                    {city}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Quick Destination Pills */}
          <div className="mt-3 flex items-center gap-1.5 overflow-x-auto pb-1">
            <span className="text-xs text-blue-200 font-medium mr-1 shrink-0">Quick jump:</span>
            {['Siem Reap', 'Phnom Penh', 'Kampot', 'Kep', 'Sihanoukville', 'Koh Kong', 'Bali', 'Tokyo', 'Seoul', 'Shanghai'].map(
              (city) => {
                const active = selectedCity === city;
                return (
                  <button
                    key={city}
                    type="button"
                    onClick={() => {
                      if (active) {
                        setSelectedCity('');
                      } else {
                        setSelectedCity(city);
                        setSelectedCountry('');
                      }
                      setPage(1);
                    }}
                    className={`text-xs px-3 py-1 rounded-full font-medium transition shrink-0 ${
                      active
                        ? 'bg-brand-yellow text-brand-navy font-bold shadow-sm'
                        : 'bg-white/15 text-white hover:bg-white/25'
                    }`}
                  >
                    {city}
                  </button>
                );
              }
            )}
          </div>
        </div>
      </section>

      {/* Main Content: Sticky Filter Sidebar + Results List (Zero empty space) */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="flex flex-col lg:flex-row items-start gap-6">
          {/* Sticky Filter Sidebar */}
          <aside className="w-full lg:w-72 shrink-0 lg:sticky lg:top-20 bg-white border border-gray-200 rounded-xl p-4 shadow-sm space-y-4">
            <div className="flex items-center justify-between border-b pb-2.5">
              <div className="flex items-center gap-1.5 font-bold text-gray-900">
                <Filter className="w-4 h-4 text-brand-blue" />
                <span>Filter stays</span>
              </div>
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={resetAllFilters}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-brand-blue hover:underline"
                >
                  <RotateCcw className="w-3 h-3" /> Reset
                </button>
              )}
            </div>

            {/* Budget Slider */}
            <div>
              <div className="flex justify-between text-xs font-semibold text-gray-700">
                <span>Max budget / night</span>
                <span className="text-brand-blue font-bold">
                  {maxPrice >= 1000 ? '$1,000+' : `$${maxPrice}`}
                </span>
              </div>
              <input
                type="range"
                min="40"
                max="1000"
                step="10"
                value={maxPrice}
                onChange={(e) => {
                  setMaxPrice(Number(e.target.value));
                  setPage(1);
                }}
                className="w-full mt-1.5 accent-brand-blue cursor-pointer"
              />
              <div className="flex justify-between text-[10px] text-gray-400">
                <span>$40</span>
                <span>$500</span>
                <span>$1,000+</span>
              </div>
            </div>

            {/* Property Type */}
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">Property Type</label>
              <select
                value={propertyType}
                onChange={(e) => {
                  setPropertyType(e.target.value);
                  setPage(1);
                }}
                className="w-full border border-gray-300 rounded-lg px-2.5 py-2 text-sm bg-white focus:border-brand-blue focus:outline-none"
              >
                <option value="">All types</option>
                <option value="hotel">Hotel</option>
                <option value="resort">Resort</option>
                <option value="villa">Villa</option>
                <option value="apartment">Apartment / Homestay</option>
                <option value="hostel">Hostel</option>
              </select>
            </div>

            {/* Minimum Guest Score */}
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">Guest Rating</label>
              <div className="grid grid-cols-3 gap-1.5">
                {[
                  { label: 'Any', val: '' },
                  { label: '8.0+', val: '8.0' },
                  { label: '9.0+', val: '9.0' },
                ].map((opt) => (
                  <button
                    key={opt.label}
                    type="button"
                    onClick={() => {
                      setMinRating(opt.val);
                      setPage(1);
                    }}
                    className={`py-1.5 text-xs font-semibold rounded-lg border transition ${
                      minRating === opt.val
                        ? 'bg-brand-blue text-white border-brand-blue'
                        : 'bg-gray-50 text-gray-700 border-gray-200 hover:bg-gray-100'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Popular Checkboxes */}
            <div className="space-y-2 pt-1 border-t">
              <p className="text-xs font-semibold text-gray-700">Popular filters</p>
              <label className="flex items-center gap-2 text-sm text-gray-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={freeCancellation}
                  onChange={(e) => {
                    setFreeCancellation(e.target.checked);
                    setPage(1);
                  }}
                  className="rounded text-brand-blue focus:ring-brand-blue"
                />
                <span>Free cancellation</span>
              </label>
              <label className="flex items-center gap-2 text-sm text-gray-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={breakfastIncluded}
                  onChange={(e) => {
                    setBreakfastIncluded(e.target.checked);
                    setPage(1);
                  }}
                  className="rounded text-brand-blue focus:ring-brand-blue"
                />
                <span>Breakfast included</span>
              </label>
            </div>
          </aside>

          {/* Right Column: Property Cards + Pagination */}
          <main className="flex-1 w-full min-w-0">
            <div className="bg-white border border-gray-200 rounded-xl px-4 py-3 mb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2 shadow-sm">
              <div>
                <h2 className="text-lg font-extrabold text-gray-900">
                  {paginatedData.total} {paginatedData.total === 1 ? 'property' : 'properties'} available
                  {selectedCity ? ` in ${selectedCity}` : selectedCountry ? ` in ${selectedCountry}` : ''}
                </h2>
                {paginatedData.total > 0 && (
                  <p className="text-xs text-gray-500">
                    Showing {paginatedData.from}–{paginatedData.to} of {paginatedData.total} stays (15 per page)
                  </p>
                )}
              </div>

              <select
                value={sort}
                onChange={(e) => {
                  setSort(e.target.value);
                  setPage(1);
                }}
                className="border border-gray-300 rounded-lg px-3 py-1.5 text-sm font-medium bg-white focus:border-brand-blue focus:outline-none"
              >
                <option value="recommended">Sort by: Our top picks</option>
                <option value="price_asc">Price (lowest first)</option>
                <option value="price_desc">Price (highest first)</option>
                <option value="rating_desc">Top reviewed (9+)</option>
              </select>
            </div>

            {loading ? (
              <div className="space-y-3">
                {[1, 2, 3, 4].map((n) => (
                  <div key={n} className="bg-white border rounded-xl p-4 h-44 animate-pulse flex gap-4">
                    <div className="w-60 bg-gray-200 rounded-lg" />
                    <div className="flex-1 space-y-3 py-2">
                      <div className="h-5 bg-gray-200 rounded w-1/2" />
                      <div className="h-3 bg-gray-200 rounded w-1/3" />
                      <div className="h-3 bg-gray-200 rounded w-3/4" />
                    </div>
                  </div>
                ))}
              </div>
            ) : paginatedData.data.length === 0 ? (
              <div className="bg-white border rounded-xl p-10 text-center shadow-sm">
                <p className="text-lg font-bold text-gray-900">No stays match your filters</p>
                <p className="text-sm text-gray-500 mt-1">
                  Try clearing your search text, switching country/province, or raising the budget slider.
                </p>
                <button
                  type="button"
                  onClick={resetAllFilters}
                  className="mt-4 bg-brand-blue hover:bg-blue-700 text-white text-sm font-semibold px-4 py-2 rounded-lg"
                >
                  Clear All Filters
                </button>
              </div>
            ) : (
              <>
                <div className="space-y-3.5">
                  {paginatedData.data.map((property) => {
                    const mapsUrl =
                      property.google_maps_url ||
                      `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                        `${property.title}, ${property.city}, ${property.country}`
                      )}`;

                    return (
                      <article
                        key={property.id}
                        className="bg-white border border-gray-200 hover:border-blue-300 rounded-xl p-4 flex flex-col md:flex-row gap-4 shadow-sm hover:shadow-md transition"
                      >
                        <Link
                          to={`/properties/${property.slug}`}
                          className="w-full md:w-64 h-48 md:h-auto shrink-0 rounded-lg overflow-hidden relative group"
                        >
                          <img
                            src={
                              property.images?.[0] ||
                              'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=800&q=80'
                            }
                            alt={property.title}
                            className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                          />
                          <span className="absolute top-2.5 left-2.5 bg-brand-navy/90 text-white text-[10px] uppercase font-bold px-2 py-0.5 rounded">
                            {property.property_type}
                          </span>
                        </Link>

                        <div className="flex-1 flex flex-col justify-between min-w-0">
                          <div>
                            <div className="flex items-start justify-between gap-3">
                              <div>
                                <div className="flex items-center gap-2 flex-wrap">
                                  <Link
                                    to={`/properties/${property.slug}`}
                                    className="text-lg font-bold text-brand-blue hover:underline leading-snug"
                                  >
                                    {property.title}
                                  </Link>
                                  <div className="flex text-brand-yellow">
                                    {Array.from({ length: property.star_rating }).map((_, idx) => (
                                      <Star key={idx} className="w-3.5 h-3.5 fill-current" />
                                    ))}
                                  </div>
                                </div>

                                <div className="flex items-center gap-2 flex-wrap mt-1 text-xs">
                                  <span className="text-gray-700 font-medium inline-flex items-center gap-1">
                                    <MapPin className="w-3.5 h-3.5 text-brand-blue" />
                                    {property.city}, {property.country}
                                  </span>
                                  <span className="text-gray-400">•</span>
                                  <span className="text-gray-500">
                                    {property.distance_from_center_km} km from center
                                  </span>
                                  <a
                                    href={mapsUrl}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="text-brand-blue font-semibold hover:underline"
                                  >
                                    Show on map
                                  </a>
                                </div>
                              </div>

                              {/* Score Badge */}
                              <div className="flex items-center gap-2 shrink-0">
                                <div className="text-right hidden sm:block">
                                  <p className="text-xs font-bold text-gray-900">
                                    {scoreLabel(Number(property.guest_rating))}
                                  </p>
                                  <p className="text-[11px] text-gray-500">
                                    {property.review_count} reviews
                                  </p>
                                </div>
                                <div className="bg-brand-navy text-white font-bold text-sm px-2.5 py-1.5 rounded-t-lg rounded-br-lg">
                                  {Number(property.guest_rating).toFixed(1)}
                                </div>
                              </div>
                            </div>

                            <p className="text-xs sm:text-sm text-gray-600 mt-2 line-clamp-2">
                              {property.description}
                            </p>

                            <div className="mt-2.5 flex flex-wrap gap-1.5">
                              {property.free_cancellation && (
                                <span className="text-[11px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200 px-2 py-0.5 rounded">
                                  ✓ Free cancellation
                                </span>
                              )}
                              {property.breakfast_included && (
                                <span className="text-[11px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200 px-2 py-0.5 rounded">
                                  ✓ Breakfast included
                                </span>
                              )}
                              {(property.amenities || []).slice(0, 3).map((amenity) => (
                                <span
                                  key={amenity}
                                  className="text-[11px] bg-gray-100 text-gray-700 px-2 py-0.5 rounded"
                                >
                                  {amenity}
                                </span>
                              ))}
                            </div>
                          </div>

                          <div className="mt-3 pt-2.5 border-t border-gray-100 flex items-end justify-between gap-3">
                            <p className="text-xs text-gray-500 truncate">{property.address}</p>

                            <div className="flex items-center gap-3 shrink-0">
                              <div className="text-right">
                                <span className="text-[11px] text-gray-500 block">1 night, 2 adults</span>
                                <span className="text-xl font-extrabold text-gray-900">
                                  ${Number(property.starting_price || 0).toFixed(0)}
                                </span>
                              </div>
                              <Link
                                to={`/properties/${property.slug}`}
                                className="bg-brand-blue hover:bg-blue-700 text-white text-sm font-semibold px-4 py-2 rounded-lg transition"
                              >
                                See availability
                              </Link>
                            </div>
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </div>

                {/* Pagination Bar (Every 15 Stays) */}
                {paginatedData.last_page > 1 && (
                  <div className="mt-6 bg-white border border-gray-200 rounded-xl px-4 py-3 flex flex-col sm:flex-row items-center justify-between gap-3 shadow-sm">
                    <p className="text-xs text-gray-600">
                      Page <span className="font-bold">{paginatedData.current_page}</span> of{' '}
                      <span className="font-bold">{paginatedData.last_page}</span> ({paginatedData.total}{' '}
                      total stays)
                    </p>

                    <div className="flex items-center gap-1.5 flex-wrap justify-center">
                      <button
                        type="button"
                        disabled={paginatedData.current_page <= 1}
                        onClick={() => goToPage(paginatedData.current_page - 1)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold rounded-lg border border-gray-300 bg-white hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed"
                      >
                        <ChevronLeft className="w-4 h-4" /> Prev
                      </button>

                      {Array.from({ length: paginatedData.last_page }, (_, idx) => idx + 1).map(
                        (pageNum) => (
                          <button
                            key={pageNum}
                            type="button"
                            onClick={() => goToPage(pageNum)}
                            className={`w-8 h-8 text-xs font-bold rounded-lg transition ${
                              pageNum === paginatedData.current_page
                                ? 'bg-brand-blue text-white shadow-sm'
                                : 'bg-white border border-gray-300 text-gray-700 hover:bg-gray-50'
                            }`}
                          >
                            {pageNum}
                          </button>
                        )
                      )}

                      <button
                        type="button"
                        disabled={paginatedData.current_page >= paginatedData.last_page}
                        onClick={() => goToPage(paginatedData.current_page + 1)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold rounded-lg border border-gray-300 bg-white hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed"
                      >
                        Next <ChevronRight className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                )}
              </>
            )}
          </main>
        </div>
      </div>
    </div>
  );
}
