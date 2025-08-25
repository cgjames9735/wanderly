// src/components/Header.jsx
import { useState } from "react";
import { Link, useLocation } from "react-router-dom";

export default function Header() {
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();

  const linkBase = "px-3 py-2 rounded-xl hover:bg-gray-100";
  const isActive = (path) =>
    pathname === path
      ? "bg-gray-100"
      : "";

  return (
    <header className="sticky top-0 z-40 bg-white/80 backdrop-blur border-b border-blue-100">
      <div className="max-w-[72rem] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2 group">
          <span className="h-8 w-8 rounded-xl bg-blue-600 block group-hover:scale-105 transition" />
          <span className="text-lg sm:text-xl font-extrabold text-blue-700">
            Wanderly AI
          </span>
        </Link>

        {/* Desktop nav */}
        <nav className="hidden md:flex items-center gap-2">
          <Link to="/" className={`${linkBase} ${isActive("/")}`}>Home</Link>
          <Link to="/popular" className={`${linkBase} ${isActive("/popular")}`}>Popular</Link>
          <Link to="/builder" className={`${linkBase} ${isActive("/builder")}`}>Itinerary Builder</Link>
          <Link to="/budget" className={`${linkBase} ${isActive("/budget")}`}>Budget</Link>
          <Link to="/share" className={`${linkBase} ${isActive("/share")}`}>Share</Link>
          <Link to="/waitlist" className="px-3 py-2 rounded-xl bg-blue-600 text-white hover:bg-blue-700">
            Join Waitlist
          </Link>
        </nav>

        {/* Mobile menu button */}
        <button
          onClick={() => setOpen((v) => !v)}
          className="md:hidden p-2 rounded-lg hover:bg-gray-100"
          aria-label="Toggle menu"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-gray-900" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
              d={open ? "M6 18L18 6M6 6l12 12" : "M4 6h16M4 12h16M4 18h16"}
            />
          </svg>
        </button>
      </div>

      {/* Mobile nav */}
      {open && (
        <div className="md:hidden border-t border-blue-100">
          <nav className="px-4 py-3 space-y-1">
            <Link onClick={() => setOpen(false)} to="/" className="block px-3 py-2 rounded-lg hover:bg-gray-100">Home</Link>
            <Link onClick={() => setOpen(false)} to="/popular" className="block px-3 py-2 rounded-lg hover:bg-gray-100">Popular</Link>
            <Link onClick={() => setOpen(false)} to="/builder" className="block px-3 py-2 rounded-lg hover:bg-gray-100">Itinerary Builder</Link>
            <Link onClick={() => setOpen(false)} to="/budget" className="block px-3 py-2 rounded-lg hover:bg-gray-100">Budget</Link>
            <Link onClick={() => setOpen(false)} to="/share" className="block px-3 py-2 rounded-lg hover:bg-gray-100">Share</Link>
            <Link onClick={() => setOpen(false)} to="/waitlist" className="block px-3 py-2 rounded-lg bg-blue-600 text-white hover:bg-blue-700">Join Waitlist</Link>
          </nav>
        </div>
      )}
    </header>
  );
}
