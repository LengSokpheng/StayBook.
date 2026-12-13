import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { CalendarCheck, Compass, Home, LogOut, ShieldCheck, User } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import SBLogo from './SBLogo';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  const navLinkClass = (path) =>
    `inline-flex items-center gap-1.5 text-sm font-medium px-3 py-1.5 rounded-full transition ${
      location.pathname === path
        ? 'bg-white/15 text-white font-semibold'
        : 'text-white/90 hover:text-white hover:bg-white/10'
    }`;

  return (
    <header className="bg-brand-navy text-white shadow-md sticky top-0 z-40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        <div className="flex items-center gap-6">
          <Link to="/" className="hover:opacity-95 transition">
            <SBLogo size="md" />
          </Link>

          <nav className="hidden md:flex items-center gap-1">
            <Link to="/" className={navLinkClass('/')}>
              <Home className="w-4 h-4" />
              <span>Home</span>
            </Link>
            <Link to="/explore" className={navLinkClass('/explore')}>
              <Compass className="w-4 h-4" />
              <span>Destinations</span>
            </Link>
          </nav>
        </div>

        <nav className="flex items-center gap-2 sm:gap-3">
          <Link
            to="/"
            className="md:hidden inline-flex items-center gap-1 text-sm font-medium hover:text-brand-yellow transition px-2"
          >
            <Home className="w-4 h-4" />
            <span>Home</span>
          </Link>

          {user ? (
            <>
              {user.role === 'admin' && (
                <Link
                  to="/admin"
                  className="inline-flex items-center gap-1.5 bg-brand-yellow text-brand-navy hover:bg-yellow-300 text-sm font-bold px-3.5 py-1.5 rounded-full shadow-sm transition"
                >
                  <ShieldCheck className="w-4 h-4" />
                  <span>Admin Dashboard</span>
                </Link>
              )}

              <Link to="/my-bookings" className={navLinkClass('/my-bookings')}>
                <CalendarCheck className="w-4 h-4" />
                <span className="hidden sm:inline">My Bookings</span>
              </Link>

              <div className="hidden sm:flex items-center gap-1.5 text-sm bg-blue-900/70 border border-blue-700/60 px-3 py-1.5 rounded-full">
                <User className="w-4 h-4 text-brand-yellow" />
                <span>{user.name}</span>
                <span className="text-[10px] uppercase bg-blue-700 px-1.5 py-0.5 rounded font-bold">
                  {user.role}
                </span>
              </div>

              <button
                onClick={handleLogout}
                title="Sign out"
                className="inline-flex items-center gap-1 text-sm bg-white/10 hover:bg-white/20 px-3 py-1.5 rounded-lg transition"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </>
          ) : (
            <>
              <Link
                to="/register"
                className="bg-white text-brand-navy hover:bg-gray-100 text-sm font-semibold px-3.5 py-1.5 rounded-lg transition"
              >
                Register
              </Link>
              <Link
                to="/login"
                className="bg-white text-brand-navy hover:bg-gray-100 text-sm font-semibold px-3.5 py-1.5 rounded-lg transition"
              >
                Sign in
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}