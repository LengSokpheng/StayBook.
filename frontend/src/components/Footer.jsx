import React from 'react';
import { Link } from 'react-router-dom';
import SBLogo from './SBLogo';

export default function Footer() {
  return (
    <footer className="bg-brand-navy text-white border-t border-blue-900 mt-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex flex-col sm:flex-row items-center gap-3 text-center sm:text-left">
          <Link to="/">
            <SBLogo size="sm" />
          </Link>
          <span className="hidden sm:inline text-blue-400">•</span>
          <p className="text-xs sm:text-sm text-blue-100">
            Hotels, homestays, resorts & villas across Asia.
          </p>
        </div>

        <div className="flex items-center gap-5 text-xs sm:text-sm text-blue-200">
          <Link to="/" className="hover:text-white transition">
            Home
          </Link>
          <Link to="/explore" className="hover:text-white transition">
            Destinations
          </Link>
          <Link to="/my-bookings" className="hover:text-white transition">
            My Bookings
          </Link>
          <span className="text-blue-300">© {new Date().getFullYear()} StayBook</span>
        </div>
      </div>
    </footer>
  );
}