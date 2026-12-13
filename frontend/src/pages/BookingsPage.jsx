import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Building2,
  Calendar,
  CheckCircle2,
  CreditCard,
  MapPin,
  XCircle,
} from 'lucide-react';
import api from '../services/api';
import PaymentModal from '../components/PaymentModal';

export default function BookingsPage() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [payingBooking, setPayingBooking] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [payError, setPayError] = useState('');

  const fetchBookings = () => {
    setLoading(true);
    api
      .get('/bookings')
      .then((res) => setBookings(res.data))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchBookings();
  }, []);

  const handleCancel = async (id) => {
    if (!window.confirm('Are you sure you want to cancel this reservation?')) return;
    await api.patch(`/bookings/${id}/cancel`);
    fetchBookings();
  };

  const handlePayExistingBooking = async ({ payment_method, card_last_four }) => {
    if (!payingBooking) return;
    setSubmitting(true);
    setPayError('');
    try {
      await api.post(`/bookings/${payingBooking.id}/pay`, {
        payment_method,
        card_last_four,
      });
      setPayingBooking(null);
      fetchBookings();
    } catch (err) {
      setPayError(err.response?.data?.message || 'Payment failed. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const renderPaymentBadge = (booking) => {
    if (booking.payment_status === 'paid') {
      const label =
        booking.payment_method === 'paypal'
          ? 'Paid via PayPal'
          : `Paid via Visa •••• ${booking.card_last_four || 'Card'}`;
      return (
        <span className="inline-flex items-center gap-1 text-xs font-bold bg-emerald-100 text-emerald-800 px-2.5 py-1 rounded-full">
          <CheckCircle2 className="w-3.5 h-3.5" />
          {label}
        </span>
      );
    }

    if (booking.payment_status === 'refunded') {
      return (
        <span className="inline-flex items-center gap-1 text-xs font-bold bg-gray-100 text-gray-700 px-2.5 py-1 rounded-full">
          Refunded
        </span>
      );
    }

    return (
      <span className="inline-flex items-center gap-1 text-xs font-bold bg-amber-100 text-amber-800 px-2.5 py-1 rounded-full">
        <Building2 className="w-3.5 h-3.5" />
        Pay at Property
      </span>
    );
  };

  if (loading) {
    return <div className="max-w-5xl mx-auto p-12 text-center">Loading your trips...</div>;
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-3xl font-extrabold text-gray-900">Bookings & Trips</h1>
          <p className="text-sm text-gray-600 mt-1">
            Manage your reservations, pay online anytime, or pay at check-in.
          </p>
        </div>
        <Link
          to="/"
          className="bg-brand-blue hover:bg-blue-700 text-white text-sm font-semibold px-4 py-2 rounded-lg transition"
        >
          Find another stay
        </Link>
      </div>

      {bookings.length === 0 ? (
        <div className="bg-white border border-gray-200 rounded-2xl p-12 text-center">
          <h2 className="text-xl font-bold text-gray-900">No reservations yet</h2>
          <p className="text-sm text-gray-500 mt-1">
            When you book a hotel or homestay, your confirmation and payment details appear here.
          </p>
          <Link
            to="/"
            className="inline-block mt-4 bg-brand-blue text-white text-sm font-semibold px-5 py-2.5 rounded-lg"
          >
            Explore stays
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {bookings.map((b) => {
            const property = b.room?.property;
            const nights = Math.max(
              1,
              Math.round((new Date(b.check_out) - new Date(b.check_in)) / (1000 * 60 * 60 * 24))
            );

            return (
              <div
                key={b.id}
                className="bg-white border border-gray-200 rounded-2xl p-5 shadow-sm flex flex-col md:flex-row justify-between gap-4"
              >
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-mono font-bold bg-blue-50 text-brand-navy border border-blue-200 px-2.5 py-0.5 rounded">
                      {b.booking_code}
                    </span>
                    <span
                      className={`text-xs font-bold uppercase px-2.5 py-0.5 rounded-full ${
                        b.status === 'confirmed'
                          ? 'bg-blue-100 text-brand-blue'
                          : 'bg-red-100 text-red-700'
                      }`}
                    >
                      {b.status}
                    </span>
                    {renderPaymentBadge(b)}
                  </div>

                  <h2 className="text-xl font-bold text-gray-900">
                    {property?.title || 'StayBook Property'}
                  </h2>
                  <p className="text-sm font-medium text-brand-blue">
                    {b.room?.name} • {b.rooms_count} room(s)
                  </p>

                  <div className="flex flex-wrap items-center gap-4 text-xs text-gray-600 pt-1">
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5 text-gray-400" />
                      {b.check_in} → {b.check_out} ({nights} nights)
                    </span>
                    {property && (
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5 text-gray-400" />
                        {property.city}, {property.country}
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex flex-col md:items-end justify-between border-t md:border-t-0 pt-3 md:pt-0 shrink-0">
                  <div className="md:text-right">
                    <span className="text-xs text-gray-500 block">Total</span>
                    <span className="text-2xl font-extrabold text-gray-900">
                      ${Number(b.total_price).toFixed(0)}
                    </span>
                  </div>

                  {b.status === 'confirmed' && (
                    <div className="flex flex-wrap items-center gap-2 mt-3">
                      {b.payment_status !== 'paid' && (
                        <button
                          type="button"
                          onClick={() => {
                            setPayError('');
                            setPayingBooking(b);
                          }}
                          className="inline-flex items-center gap-1.5 bg-brand-blue hover:bg-blue-700 text-white text-xs font-bold px-3.5 py-2 rounded-lg shadow-sm transition"
                        >
                          <CreditCard className="w-3.5 h-3.5" />
                          Pay Now (Visa / PayPal)
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => handleCancel(b.id)}
                        className="inline-flex items-center gap-1 border border-red-200 text-red-600 hover:bg-red-50 text-xs font-semibold px-3 py-2 rounded-lg transition"
                      >
                        <XCircle className="w-3.5 h-3.5" />
                        Cancel
                      </button>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {payingBooking && (
        <PaymentModal
          isOpen={Boolean(payingBooking)}
          onClose={() => setPayingBooking(null)}
          submitting={submitting}
          error={payError}
          defaultMethod="visa_card"
          bookingSummary={{
            propertyTitle: payingBooking.room?.property?.title || 'StayBook Property',
            roomName: payingBooking.room?.name || 'Room',
            nights: Math.max(
              1,
              Math.round(
                (new Date(payingBooking.check_out) - new Date(payingBooking.check_in)) /
                  (1000 * 60 * 60 * 24)
              )
            ),
            roomsCount: payingBooking.rooms_count,
            totalPrice: payingBooking.total_price,
            guestName: payingBooking.guest_name,
            guestEmail: payingBooking.guest_email,
          }}
          onConfirmPayment={handlePayExistingBooking}
        />
      )}
    </div>
  );
}
