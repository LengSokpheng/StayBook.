import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import SearchBar from '../components/SearchBar';
import PropertyCard from '../components/PropertyCard';

const PROPERTY_TYPES = [
  { type: 'hotel', label: 'Hotels', img: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=600&q=80' },
  { type: 'apartment', label: 'Apartments', img: 'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=600&q=80' },
  { type: 'resort', label: 'Resorts', img: 'https://images.unsplash.com/photo-1570077188670-e3a8d69ac5ff?auto=format&fit=crop&w=600&q=80' },
  { type: 'villa', label: 'Villas', img: 'https://images.unsplash.com/photo-1540541338287-41700207dee6?auto=format&fit=crop&w=600&q=80' },
];

export default function HomePage() {
  const [featured, setFeatured] = useState([]);
  const [destinations, setDestinations] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([api.get('/properties/featured'), api.get('/properties/destinations')])
      .then(([featRes, destRes]) => {
        setFeatured(featRes.data);
        setDestinations(destRes.data);
      })
      .finally(() => setLoading(false));
  }, []);

  return (
    <div>
      <section className="bg-brand-navy text-white pt-10 pb-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight">
            Find your next stay
          </h1>
          <p className="mt-3 text-lg sm:text-xl text-blue-100">
            Search deals on hotels, homes, and much more...
          </p>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-8">
        <SearchBar />
      </div>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-12">
        <h2 className="text-2xl font-bold text-gray-900">Trending destinations</h2>
        <p className="text-sm text-gray-600 mt-1">Most popular choices for travelers around the world</p>
        <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {destinations.map((dest) => (
            <Link
              key={dest.city}
              to={`/search?destination=${encodeURIComponent(dest.city)}`}
              className="relative h-56 rounded-xl overflow-hidden group shadow"
            >
              <img
                src={dest.image}
                alt={dest.city}
                className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
              <div className="absolute bottom-4 left-4 text-white">
                <h3 className="text-xl font-bold">{dest.city}</h3>
                <p className="text-xs text-gray-200">{dest.country} • {dest.property_count} properties</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-12">
        <h2 className="text-2xl font-bold text-gray-900">Browse by property type</h2>
        <div className="mt-4 grid grid-cols-2 md:grid-cols-4 gap-4">
          {PROPERTY_TYPES.map((item) => (
            <Link
              key={item.type}
              to={`/search?property_type=${item.type}`}
              className="group"
            >
              <div className="h-40 rounded-xl overflow-hidden">
                <img
                  src={item.img}
                  alt={item.label}
                  className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                />
              </div>
              <h3 className="mt-2 font-bold text-gray-900 group-hover:text-brand-blue">{item.label}</h3>
            </Link>
          ))}
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-12 pb-16">
        <h2 className="text-2xl font-bold text-gray-900">Homes guests love</h2>
        <p className="text-sm text-gray-600 mt-1">Top-rated properties with verified guest reviews</p>

        {loading ? (
          <div className="mt-6 text-center py-12 text-gray-500">Loading top properties...</div>
        ) : (
          <div className="mt-4 space-y-4">
            {featured.map((property) => (
              <PropertyCard key={property.id} property={property} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
