import React from 'react';
import { Link } from 'react-router-dom';
import { Check, MapPin, Star } from 'lucide-react';

export default function PropertyCard({ property, queryString = '' }) {
  const image =
    property.images?.[0] ||
    'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=900&q=80';

  const ratingLabel =
    property.guest_rating >= 9.5
      ? 'Exceptional'
      : property.guest_rating >= 9.0
      ? 'Superb'
      : property.guest_rating >= 8.5
      ? 'Fabulous'
      : 'Very Good';

  return (
    <div className="bg-white border border-gray-200 rounded-xl p-4 flex flex-col md:flex-row gap-4 shadow-sm hover:shadow-md transition">
      <Link
        to={`/properties/${property.slug}${queryString ? `?${queryString}` : ''}`}
        className="md:w-64 h-48 shrink-0 overflow-hidden rounded-lg"
      >
        <img
          src={image}
          alt={property.title}
          className="w-full h-full object-cover hover:scale-105 transition duration-300"
        />
      </Link>

      <div className="flex-1 flex flex-col justify-between">
        <div>
          <div className="flex items-start justify-between gap-2">
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <Link
                  to={`/properties/${property.slug}${queryString ? `?${queryString}` : ''}`}
                  className="text-xl font-bold text-brand-blue hover:underline"
                >
                  {property.title}
                </Link>
                <div className="flex items-center text-brand-yellow">
                  {Array.from({ length: property.star_rating }).map((_, i) => (
                    <Star key={i} className="w-3.5 h-3.5 fill-current" />
                  ))}
                </div>
                <span className="text-xs uppercase font-semibold bg-gray-100 text-gray-600 px-2 py-0.5 rounded">
                  {property.property_type}
                </span>
              </div>
              <p className="text-xs text-gray-600 mt-1 flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5 text-brand-blue" />
                {property.city}, {property.country} • {property.distance_from_center_km} km from center
              </p>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <div className="text-right hidden sm:block">
                <p className="text-sm font-semibold text-gray-900">{ratingLabel}</p>
                <p className="text-xs text-gray-500">{property.review_count} reviews</p>
              </div>
              <div className="bg-brand-navy text-white font-bold text-sm px-2.5 py-1.5 rounded-t-lg rounded-br-lg">
                {Number(property.guest_rating).toFixed(1)}
              </div>
            </div>
          </div>

          <p className="text-sm text-gray-600 mt-3 line-clamp-2">{property.description}</p>

          <div className="mt-3 flex flex-wrap gap-3 text-xs font-medium text-emerald-700">
            {property.free_cancellation && (
              <span className="inline-flex items-center gap-1">
                <Check className="w-3.5 h-3.5" /> Free cancellation
              </span>
            )}
            {property.breakfast_included && (
              <span className="inline-flex items-center gap-1">
                <Check className="w-3.5 h-3.5" /> Breakfast included
              </span>
            )}
          </div>
        </div>

        <div className="mt-4 pt-3 border-t border-gray-100 flex items-end justify-between">
          <div className="flex flex-wrap gap-1.5">
            {(property.amenities || []).slice(0, 3).map((item) => (
              <span key={item} className="text-xs bg-gray-100 text-gray-700 px-2 py-1 rounded">
                {item}
              </span>
            ))}
          </div>

          <div className="text-right">
            <p className="text-xs text-gray-500">1 night, 2 adults</p>
            <p className="text-2xl font-bold text-gray-900">
              ${Number(property.rooms_min_price_per_night || 150).toFixed(0)}
            </p>
            <Link
              to={`/properties/${property.slug}${queryString ? `?${queryString}` : ''}`}
              className="mt-1.5 inline-block bg-brand-blue hover:bg-blue-700 text-white text-sm font-semibold px-4 py-2 rounded transition"
            >
              See availability
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
