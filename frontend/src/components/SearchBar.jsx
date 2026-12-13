import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { BedDouble, Calendar, Search, Users } from 'lucide-react';

export default function SearchBar({ initialValues = {} }) {
  const navigate = useNavigate();

  const tomorrow = new Date(Date.now() + 86400000).toISOString().split('T')[0];
  const threeDaysLater = new Date(Date.now() + 3 * 86400000).toISOString().split('T')[0];

  const [destination, setDestination] = useState(initialValues.destination || '');
  const [checkIn, setCheckIn] = useState(initialValues.check_in || tomorrow);
  const [checkOut, setCheckOut] = useState(initialValues.check_out || threeDaysLater);
  const [adults, setAdults] = useState(initialValues.adults || 2);
  const [rooms, setRooms] = useState(initialValues.rooms || 1);

  const handleSubmit = (e) => {
    e.preventDefault();
    const params = new URLSearchParams({
      destination,
      check_in: checkIn,
      check_out: checkOut,
      adults: String(adults),
      rooms: String(rooms),
    });
    navigate(`/search?${params.toString()}`);
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-brand-yellow p-1.5 rounded-lg shadow-lg grid grid-cols-1 md:grid-cols-12 gap-1.5"
    >
      <div className="md:col-span-4 bg-white rounded flex items-center px-3 py-2.5">
        <BedDouble className="w-5 h-5 text-gray-500 mr-2 shrink-0" />
        <input
          type="text"
          value={destination}
          onChange={(e) => setDestination(e.target.value)}
          placeholder="Where are you going? (e.g., Tokyo, Paris, Bali)"
          className="w-full text-sm text-gray-900 focus:outline-none"
        />
      </div>

      <div className="md:col-span-4 bg-white rounded flex items-center px-3 py-2.5 gap-2">
        <Calendar className="w-5 h-5 text-gray-500 shrink-0" />
        <input
          type="date"
          value={checkIn}
          min={tomorrow}
          onChange={(e) => setCheckIn(e.target.value)}
          className="w-full text-xs sm:text-sm text-gray-900 focus:outline-none"
          required
        />
        <span className="text-gray-400">→</span>
        <input
          type="date"
          value={checkOut}
          min={checkIn || tomorrow}
          onChange={(e) => setCheckOut(e.target.value)}
          className="w-full text-xs sm:text-sm text-gray-900 focus:outline-none"
          required
        />
      </div>

      <div className="md:col-span-2 bg-white rounded flex items-center px-3 py-2.5 gap-2">
        <Users className="w-5 h-5 text-gray-500 shrink-0" />
        <select
          value={adults}
          onChange={(e) => setAdults(Number(e.target.value))}
          className="text-xs sm:text-sm text-gray-900 bg-transparent focus:outline-none w-full"
        >
          {[1, 2, 3, 4, 6].map((n) => (
            <option key={n} value={n}>
              {n} {n === 1 ? 'Adult' : 'Adults'}
            </option>
          ))}
        </select>
        <select
          value={rooms}
          onChange={(e) => setRooms(Number(e.target.value))}
          className="text-xs sm:text-sm text-gray-900 bg-transparent focus:outline-none w-full"
        >
          {[1, 2, 3, 4].map((r) => (
            <option key={r} value={r}>
              {r} {r === 1 ? 'Room' : 'Rooms'}
            </option>
          ))}
        </select>
      </div>

      <button
        type="submit"
        className="md:col-span-2 bg-brand-blue hover:bg-blue-700 text-white font-bold text-base rounded py-2.5 px-4 flex items-center justify-center gap-2 transition"
      >
        <Search className="w-5 h-5" />
        Search
      </button>
    </form>
  );
}
