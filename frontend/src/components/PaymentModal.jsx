import React, { useState } from 'react';
import {
  Building2,
  CheckCircle2,
  CreditCard,
  Lock,
  ShieldCheck,
  Sparkles,
  X,
} from 'lucide-react';

export default function PaymentModal({
  isOpen,
  onClose,
  bookingSummary,
  onConfirmPayment,
  submitting = false,
  error = '',
  defaultMethod = 'pay_at_property',
}) {
  const [method, setMethod] = useState(defaultMethod);
  const [cardHolder, setCardHolder] = useState(bookingSummary?.guestName || '');
  const [cardNumber, setCardNumber] = useState('');
  const [expiry, setExpiry] = useState('');
  const [cvv, setCvv] = useState('');
  const [paypalEmail, setPaypalEmail] = useState(bookingSummary?.guestEmail || '');
  const [localError, setLocalError] = useState('');

  if (!isOpen || !bookingSummary) return null;

  const formatCardNumber = (val) => {
    const digits = val.replace(/\D/g, '').slice(0, 16);
    return digits.replace(/(.{4})/g, '$1 ').trim();
  };

  const formatExpiry = (val) => {
    const digits = val.replace(/\D/g, '').slice(0, 4);
    if (digits.length >= 3) return `${digits.slice(0, 2)}/${digits.slice(2)}`;
    return digits;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setLocalError('');

    if (method === 'visa_card') {
      const rawDigits = cardNumber.replace(/\s/g, '');
      if (rawDigits.length < 13) {
        setLocalError('Please enter a valid 16-digit Visa / Mastercard number.');
        return;
      }
      if (!cardHolder.trim()) {
        setLocalError('Please enter the cardholder name.');
        return;
      }
      if (expiry.length < 5 || cvv.length < 3) {
        setLocalError('Please enter a valid card expiry date (MM/YY) and CVV.');
        return;
      }
      onConfirmPayment({
        payment_method: 'visa_card',
        card_last_four: rawDigits.slice(-4),
      });
      return;
    }

    if (method === 'paypal') {
      if (!paypalEmail.includes('@')) {
        setLocalError('Please enter a valid PayPal email address.');
        return;
      }
      onConfirmPayment({
        payment_method: 'paypal',
        card_last_four: null,
      });
      return;
    }

    onConfirmPayment({
      payment_method: 'pay_at_property',
      card_last_four: null,
    });
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-[1px] flex items-center justify-center p-4 z-50 overflow-y-auto">
      <div className="bg-white rounded-2xl max-w-lg w-full shadow-2xl border border-gray-200 overflow-hidden my-6">
        {/* Top Booking.com-style header */}
        <div className="bg-brand-navy text-white px-6 py-4 flex items-center justify-between">
          <div>
            <p className="text-xs uppercase tracking-wider text-brand-yellow font-bold">
              Step 2 of 2 • How do you want to pay?
            </p>
            <h3 className="text-lg font-extrabold mt-0.5">Choose your payment option</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-white/80 hover:text-white hover:bg-white/10 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Reservation summary strip */}
        <div className="bg-brand-light border-b border-blue-200 px-6 py-3.5 flex items-center justify-between gap-4">
          <div>
            <p className="text-sm font-bold text-gray-900">{bookingSummary.propertyTitle}</p>
            <p className="text-xs text-gray-600">
              {bookingSummary.roomName} • {bookingSummary.nights}{' '}
              {bookingSummary.nights === 1 ? 'night' : 'nights'}
              {bookingSummary.roomsCount ? ` • ${bookingSummary.roomsCount} room(s)` : ''}
            </p>
          </div>
          <div className="text-right shrink-0">
            <span className="text-xs text-gray-500 block">Total price</span>
            <span className="text-xl font-extrabold text-brand-navy">
              ${Number(bookingSummary.totalPrice).toFixed(0)}
            </span>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {(error || localError) && (
            <div className="p-3 bg-red-50 border border-red-200 text-red-700 text-sm rounded-lg">
              {localError || error}
            </div>
          )}

          {/* Option 1: Pay at the Property (Booking.com signature feature) */}
          <label
            onClick={() => setMethod('pay_at_property')}
            className={`block border-2 rounded-xl p-4 cursor-pointer transition ${
              method === 'pay_at_property'
                ? 'border-brand-blue bg-blue-50/50'
                : 'border-gray-200 hover:border-gray-300'
            }`}
          >
            <div className="flex items-start gap-3">
              <input
                type="radio"
                name="payment_method"
                checked={method === 'pay_at_property'}
                onChange={() => setMethod('pay_at_property')}
                className="mt-1 accent-brand-blue"
              />
              <div className="flex-1">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-bold text-gray-900 flex items-center gap-1.5">
                    <Building2 className="w-4 h-4 text-brand-blue" />
                    Pay at the property
                  </span>
                  <span className="text-[11px] font-bold bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full">
                    No prepayment needed
                  </span>
                </div>
                <p className="text-xs text-gray-600 mt-1">
                  Reserve now for $0 today. Pay directly at the hotel reception upon check-in.
                </p>
              </div>
            </div>
          </label>

          {/* Option 2: Visa / Debit or Credit Card */}
          <div
            onClick={() => setMethod('visa_card')}
            className={`border-2 rounded-xl p-4 cursor-pointer transition ${
              method === 'visa_card'
                ? 'border-brand-blue bg-blue-50/50'
                : 'border-gray-200 hover:border-gray-300'
            }`}
          >
            <div className="flex items-start gap-3">
              <input
                type="radio"
                name="payment_method"
                checked={method === 'visa_card'}
                onChange={() => setMethod('visa_card')}
                className="mt-1 accent-brand-blue"
              />
              <div className="flex-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold text-gray-900 flex items-center gap-1.5">
                    <CreditCard className="w-4 h-4 text-brand-blue" />
                    Visa / Mastercard
                  </span>
                  <div className="flex items-center gap-1.5">
                    <span className="px-2 py-0.5 text-[11px] font-black italic bg-blue-900 text-white rounded">
                      VISA
                    </span>
                    <span className="px-2 py-0.5 text-[11px] font-bold bg-amber-500 text-white rounded">
                      MC
                    </span>
                  </div>
                </div>
                <p className="text-xs text-gray-600 mt-1">
                  Instant online confirmation with secure card payment.
                </p>

                {method === 'visa_card' && (
                  <div
                    onClick={(e) => e.stopPropagation()}
                    className="mt-4 pt-3 border-t border-blue-200 space-y-3"
                  >
                    <div>
                      <label className="block text-xs font-semibold text-gray-700">
                        Cardholder&apos;s Name
                      </label>
                      <input
                        type="text"
                        placeholder="Name on Visa card"
                        value={cardHolder}
                        onChange={(e) => setCardHolder(e.target.value)}
                        className="w-full border border-gray-300 bg-white rounded-lg px-3 py-2 text-sm mt-1 focus:border-brand-blue focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-gray-700">
                        Card Number
                      </label>
                      <input
                        type="text"
                        inputMode="numeric"
                        placeholder="4532 •••• •••• 1234"
                        value={cardNumber}
                        onChange={(e) => setCardNumber(formatCardNumber(e.target.value))}
                        className="w-full border border-gray-300 bg-white rounded-lg px-3 py-2 text-sm mt-1 tracking-wider focus:border-brand-blue focus:outline-none"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-semibold text-gray-700">
                          Expiry Date
                        </label>
                        <input
                          type="text"
                          inputMode="numeric"
                          placeholder="MM/YY"
                          value={expiry}
                          onChange={(e) => setExpiry(formatExpiry(e.target.value))}
                          className="w-full border border-gray-300 bg-white rounded-lg px-3 py-2 text-sm mt-1 focus:border-brand-blue focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-gray-700">CVV</label>
                        <input
                          type="password"
                          inputMode="numeric"
                          maxLength={4}
                          placeholder="123"
                          value={cvv}
                          onChange={(e) => setCvv(e.target.value.replace(/\D/g, ''))}
                          className="w-full border border-gray-300 bg-white rounded-lg px-3 py-2 text-sm mt-1 focus:border-brand-blue focus:outline-none"
                        />
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Option 3: PayPal */}
          <div
            onClick={() => setMethod('paypal')}
            className={`border-2 rounded-xl p-4 cursor-pointer transition ${
              method === 'paypal'
                ? 'border-brand-blue bg-blue-50/50'
                : 'border-gray-200 hover:border-gray-300'
            }`}
          >
            <div className="flex items-start gap-3">
              <input
                type="radio"
                name="payment_method"
                checked={method === 'paypal'}
                onChange={() => setMethod('paypal')}
                className="mt-1 accent-brand-blue"
              />
              <div className="flex-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold text-gray-900">PayPal</span>
                  <span className="px-2.5 py-0.5 text-xs font-extrabold italic bg-[#003087] text-white rounded">
                    Pay<span className="text-[#0079C1]">Pal</span>
                  </span>
                </div>
                <p className="text-xs text-gray-600 mt-1">
                  Pay fast and securely using your PayPal account.
                </p>

                {method === 'paypal' && (
                  <div
                    onClick={(e) => e.stopPropagation()}
                    className="mt-3 pt-3 border-t border-blue-200"
                  >
                    <label className="block text-xs font-semibold text-gray-700">
                      PayPal Account Email
                    </label>
                    <input
                      type="email"
                      placeholder="you@paypal.com"
                      value={paypalEmail}
                      onChange={(e) => setPaypalEmail(e.target.value)}
                      className="w-full border border-gray-300 bg-white rounded-lg px-3 py-2 text-sm mt-1 focus:border-brand-blue focus:outline-none"
                    />
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Booking.com style reassurance perks */}
          <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-3 text-xs text-emerald-900 space-y-1">
            <p className="font-bold flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-emerald-600" />
              Booking.com-style flexible protection
            </p>
            <p className="flex items-center gap-1.5 text-emerald-800">
              <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
              Free cancellation before check-in • Instant booking code
            </p>
          </div>

          <div className="flex items-center justify-between gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 text-sm font-medium text-gray-600 hover:bg-gray-100 rounded-lg transition"
            >
              Back
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="flex-1 inline-flex items-center justify-center gap-2 bg-brand-blue hover:bg-blue-700 text-white font-bold text-sm py-2.5 px-5 rounded-lg shadow-sm transition"
            >
              <Lock className="w-4 h-4" />
              {submitting
                ? 'Processing...'
                : method === 'pay_at_property'
                ? 'Complete Reservation ($0 Due Now)'
                : `Pay $${Number(bookingSummary.totalPrice).toFixed(0)} & Confirm`}
            </button>
          </div>

          <p className="text-[11px] text-gray-400 text-center flex items-center justify-center gap-1">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
            256-bit SSL encrypted checkout • Your payment details are protected
          </p>
        </form>
      </div>
    </div>
  );
}
