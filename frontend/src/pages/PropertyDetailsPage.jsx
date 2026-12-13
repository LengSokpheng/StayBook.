import React, { useEffect, useState } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { CheckCircle2, ExternalLink, MapPin, Share2, Star, Users } from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import PaymentModal from '../components/PaymentModal';

export default function PropertyDetailsPage() {
  const { slug } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const tomorrow = new Date(Date.now() + 86400000).toISOString().split('T')[0];
  const threeDaysLater = new Date(Date.now() + 3 * 86400000).toISOString().split('T')[0];

  const [property, setProperty] = useState(null);
  const [loading, setLoading] = useState(true);
  const [checkIn, setCheckIn] = useState(searchParams.get('check_in') || tomorrow);
  const [checkOut, setCheckOut] = useState(searchParams.get('check_out') || threeDaysLater);
  const [selectedRoom, setSelectedRoom] = useState(null);
  const [roomsCount, setRoomsCount] = useState(1);
  const [guestName, setGuestName] = useState('');
  const [guestEmail, setGuestEmail] = useState('');
  const [specialRequests, setSpecialRequests] = useState('');
  const [showPaymentStep, setShowPaymentStep] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (user) {
      setGuestName(user.name);
      setGuestEmail(user.email);
    }
  }, [user]);

  useEffect(() => {
    setLoading(true);
    api
      .get(`/properties/${slug}`, { params: { check_in: checkIn, check_out: checkOut } })
      .then((res) => setProperty(res.data))
      .finally(() => setLoading(false));
  }, [slug, checkIn, checkOut]);

  const handleProceedToPayment = (e) => {
    e.preventDefault();
    if (!user) {
      navigate('/login');
      return;
    }
    setError('');
    setShowPaymentStep(true);
  };

  const handleConfirmPayment = async ({ payment_method, card_last_four }) => {
    setSubmitting(true);
    setError('');
    try {
      await api.post('/bookings', {
        room_id: selectedRoom.id,
        check_in: checkIn,
        check_out: checkOut,
        adults: selectedRoom.max_adults,
        children: 0,
        rooms_count: roomsCount,
        guest_name: guestName,
        guest_email: guestEmail,
        special_requests: specialRequests,
        payment_method,
        card_last_four,
      });
      setShowPaymentStep(false);
      setSelectedRoom(null);
      navigate('/my-bookings');
    } catch (err) {
      setError(err.response?.data?.message || 'Booking failed. Please check dates and availability.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <div className="max-w-7xl mx-auto p-12 text-center">Loading property...</div>;
  if (!property) return <div className="max-w-7xl mx-auto p-12 text-center">Property not found.</div>;

  const nights = Math.max(
    1,
    Math.round((new Date(checkOut) - new Date(checkIn)) / (1000 * 60 * 60 * 24))
  );

  const placeQuery = `${property.title}, ${property.address}, ${property.city}, ${property.country}`;
  const mapsUrl =
    property.google_maps_url ||
    `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(placeQuery)}`;
  const embedUrl = `https://www.google.com/maps?q=${encodeURIComponent(placeQuery)}&output=embed`;

  const handleShare = () => {
    navigator.clipboard?.writeText(mapsUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs uppercase font-bold bg-blue-100 text-brand-navy px-2 py-0.5 rounded">
              {property.property_type}
            </span>
            <div className="flex text-brand-yellow">
              {Array.from({ length: property.star_rating }).map((_, i) => (
                <Star key={i} className="w-4 h-4 fill-current" />
              ))}
            </div>
          </div>
          <h1 className="text-3xl font-extrabold text-gray-900 mt-1">{property.title}</h1>
          <p className="text-sm text-gray-600 flex items-center gap-1 mt-1">
            <MapPin className="w-4 h-4 text-brand-blue" />
            {property.address}, {property.city}, {property.country}
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="text-right">
            <p className="font-bold text-gray-900">Guest Score</p>
            <p className="text-xs text-gray-500">{property.review_count} verified reviews</p>
          </div>
          <div className="bg-brand-navy text-white font-bold text-lg px-3 py-2 rounded-t-lg rounded-br-lg">
            {Number(property.guest_rating).toFixed(1)}
          </div>
        </div>
      </div>

      <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-3 h-72 md:h-96">
        {(property.images || []).slice(0, 3).map((img, idx) => (
          <img
            key={idx}
            src={img}
            alt={`${property.title} ${idx + 1}`}
            className="w-full h-full object-cover rounded-xl"
          />
        ))}
      </div>

      <div className="mt-8 grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2">
          <h2 className="text-xl font-bold">About this property</h2>
          <p className="mt-3 text-gray-700 leading-relaxed">{property.description}</p>

          <h3 className="text-lg font-bold mt-6">Most popular facilities</h3>
          <div className="mt-3 flex flex-wrap gap-2">
            {(property.amenities || []).map((amenity) => (
              <span
                key={amenity}
                className="inline-flex items-center gap-1.5 bg-emerald-50 text-emerald-800 text-sm px-3 py-1.5 rounded-lg"
              >
                <CheckCircle2 className="w-4 h-4" />
                {amenity}
              </span>
            ))}
          </div>
        </div>

        {/* Right Sidebar: Location Score Card + Mini Map Card + Highlights */}
        <div className="space-y-4">
          <div className="bg-white border border-gray-200 rounded-xl p-4 flex items-center justify-between shadow-sm">
            <div>
              <p className="font-bold text-gray-900 text-base">Excellent location!</p>
              <p className="text-xs text-gray-500">{property.city}, {property.country}</p>
            </div>
            <div className="border border-gray-300 rounded-lg px-2.5 py-1.5 font-extrabold text-gray-900 text-base">
              {Number(property.guest_rating).toFixed(1)}
            </div>
          </div>

          <div className="relative h-40 rounded-xl overflow-hidden border border-gray-200 shadow-sm">
            <iframe
              title={`Mini Map for ${property.title}`}
              src={embedUrl}
              className="w-full h-full border-0 pointer-events-none"
              loading="lazy"
            />
            <div className="absolute inset-0 bg-black/10 flex flex-col items-center justify-center">
              <MapPin className="w-8 h-8 text-brand-blue drop-shadow mb-1.5 fill-brand-blue/20" />
              <a
                href={mapsUrl}
                target="_blank"
                rel="noreferrer"
                className="bg-brand-blue hover:bg-blue-700 text-white text-xs font-bold px-4 py-2 rounded-lg shadow-md transition"
              >
                Show on map
              </a>
            </div>
          </div>

          <div className="bg-brand-light border border-blue-200 rounded-xl p-5 space-y-4">
            <div>
              <h3 className="font-bold text-lg text-brand-navy">Property Highlights</h3>
              <ul className="mt-2 space-y-1.5 text-sm text-gray-700">
                <li>• {property.distance_from_center_km} km from city center</li>
                {property.free_cancellation && <li>• Free cancellation available</li>}
                {property.breakfast_included && <li>• Delicious breakfast included</li>}
              </ul>
            </div>

            <div className="pt-3 border-t border-blue-200 flex items-center gap-2">
              <a
                href={mapsUrl}
                target="_blank"
                rel="noreferrer"
                className="flex-1 inline-flex items-center justify-center gap-1.5 bg-brand-blue hover:bg-blue-700 text-white text-sm font-semibold px-4 py-2 rounded-lg transition"
              >
                Open Google Maps
                <ExternalLink className="w-4 h-4" />
              </a>
              <button
                type="button"
                onClick={handleShare}
                className="inline-flex items-center gap-1.5 bg-white border border-blue-300 text-brand-navy hover:bg-blue-50 text-sm font-semibold px-3.5 py-2 rounded-lg transition"
              >
                <Share2 className="w-4 h-4" />
                {copied ? 'Copied' : 'Share'}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Find This Place - Live Google Maps Embed + Google Maps URL */}
      <div className="mt-10 bg-white border border-gray-200 rounded-xl p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Find This Place</h2>
            <p className="text-sm text-gray-600 mt-0.5">
              {property.address}, {property.city}, {property.country}
            </p>
          </div>
          <a
            href={mapsUrl}
            target="_blank"
            rel="noreferrer"
            className="text-xs font-semibold text-brand-blue hover:underline break-all"
          >
            {mapsUrl}
          </a>
        </div>

        <div className="w-full h-80 rounded-xl overflow-hidden border border-gray-200">
          <iframe
            title={`Google Map for ${property.title}`}
            src={embedUrl}
            className="w-full h-full border-0"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          />
        </div>
      </div>

      {/* Availability */}
      <div className="mt-10 bg-white border border-gray-200 rounded-xl p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b">
          <h2 className="text-2xl font-bold">Availability</h2>
          <div className="flex flex-wrap items-center gap-3">
            <div>
              <label className="block text-xs text-gray-500">Check-in</label>
              <input
                type="date"
                value={checkIn}
                min={tomorrow}
                onChange={(e) => setCheckIn(e.target.value)}
                className="border rounded px-3 py-1.5 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs text-gray-500">Check-out</label>
              <input
                type="date"
                value={checkOut}
                min={checkIn}
                onChange={(e) => setCheckOut(e.target.value)}
                className="border rounded px-3 py-1.5 text-sm"
              />
            </div>
          </div>
        </div>

        <div className="divide-y">
          {(property.rooms || []).map((room) => (
            <div key={room.id} className="py-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <h3 className="text-lg font-bold text-brand-blue">{room.name}</h3>
                <p className="text-sm text-gray-600 mt-1">
                  {room.bed_type} • {room.size_sqm} m² •{' '}
                  <span className="inline-flex items-center gap-1">
                    <Users className="w-3.5 h-3.5" /> Max {room.max_adults} adults
                  </span>
                </p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {(room.amenities || []).map((a) => (
                    <span key={a} className="text-xs bg-gray-100 px-2 py-0.5 rounded text-gray-700">
                      {a}
                    </span>
                  ))}
                </div>
              </div>

              <div className="text-left md:text-right shrink-0">
                <p className="text-xs text-gray-500">
                  {nights} {nights === 1 ? 'night' : 'nights'} total
                </p>
                <p className="text-2xl font-bold text-gray-900">
                  ${(room.price_per_night * nights).toFixed(0)}
                </p>
                <p className="text-xs text-emerald-700 font-medium mt-0.5">
                  {room.available_rooms} rooms left
                </p>
                <button
                  disabled={room.available_rooms < 1}
                  onClick={() => {
                    setSelectedRoom(room);
                    setRoomsCount(1);
                  }}
                  className="mt-2 bg-brand-blue hover:bg-blue-700 disabled:bg-gray-300 text-white font-semibold text-sm px-5 py-2 rounded transition"
                >
                  {room.available_rooms > 0 ? 'I’ll reserve' : 'Sold out'}
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {selectedRoom && !showPaymentStep && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl">
            <p className="text-xs font-bold uppercase tracking-wider text-brand-blue">
              Step 1 of 2 • Guest Details
            </p>
            <h3 className="text-xl font-bold text-gray-900 mt-0.5">Complete your reservation</h3>
            <p className="text-sm text-gray-600 mt-1">
              {property.title} — <strong>{selectedRoom.name}</strong>
            </p>
            <p className="text-xs text-gray-500 mt-1">
              {checkIn} to {checkOut} ({nights} nights)
            </p>

            {error && <div className="mt-3 p-2.5 bg-red-50 text-red-700 text-sm rounded">{error}</div>}

            <form onSubmit={handleProceedToPayment} className="mt-4 space-y-3">
              <div>
                <label className="block text-xs font-semibold text-gray-700">Number of Rooms</label>
                <select
                  value={roomsCount}
                  onChange={(e) => setRoomsCount(Number(e.target.value))}
                  className="w-full border rounded-lg px-3 py-2 text-sm mt-1"
                >
                  {Array.from({ length: selectedRoom.available_rooms }).map((_, i) => (
                    <option key={i + 1} value={i + 1}>
                      {i + 1} room(s) — ${(selectedRoom.price_per_night * nights * (i + 1)).toFixed(0)}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700">Full Name</label>
                <input
                  type="text"
                  required
                  value={guestName}
                  onChange={(e) => setGuestName(e.target.value)}
                  className="w-full border rounded-lg px-3 py-2 text-sm mt-1"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700">Email Address</label>
                <input
                  type="email"
                  required
                  value={guestEmail}
                  onChange={(e) => setGuestEmail(e.target.value)}
                  className="w-full border rounded-lg px-3 py-2 text-sm mt-1"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700">Special Requests (optional)</label>
                <textarea
                  rows="2"
                  value={specialRequests}
                  onChange={(e) => setSpecialRequests(e.target.value)}
                  placeholder="Late check-in, high floor, airport pickup..."
                  className="w-full border rounded-lg px-3 py-2 text-sm mt-1"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setSelectedRoom(null)}
                  className="px-4 py-2 text-sm font-medium text-gray-600 hover:bg-gray-100 rounded-lg"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-sm font-semibold bg-brand-blue hover:bg-blue-700 text-white rounded-lg"
                >
                  Next: Payment Options →
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {selectedRoom && showPaymentStep && (
        <PaymentModal
          isOpen={showPaymentStep}
          onClose={() => setShowPaymentStep(false)}
          submitting={submitting}
          error={error}
          bookingSummary={{
            propertyTitle: property.title,
            roomName: selectedRoom.name,
            nights,
            roomsCount,
            totalPrice: selectedRoom.price_per_night * nights * roomsCount,
            guestName,
            guestEmail,
          }}
          onConfirmPayment={handleConfirmPayment}
        />
      )}
    </div>
  );
}
