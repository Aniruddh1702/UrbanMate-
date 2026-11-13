'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  Compass,
  MapPin,
  Bot,
  UtensilsCrossed,
  TrainFront,
  ShieldCheck,
  User,
} from 'lucide-react';

interface NavbarProps {
  onOpenAuth?: () => void;
  onOpenBuddy?: () => void;
  selectedCity?: string;
  onSelectCity?: (city: string) => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  onOpenAuth,
  onOpenBuddy,
  selectedCity = 'Delhi NCR',
  onSelectCity,
}) => {
  const [cityMenuOpen, setCityMenuOpen] = useState(false);
  const cities = ['Delhi NCR', 'Bengaluru', 'Pune'];

  return (
    <header className="sticky top-0 z-40 w-full border-b border-sand/80 bg-ivory-100/90 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-18 flex items-center justify-between">
        {/* Brand Logo with 3D Spatial Emblem */}
        <Link href="/" className="flex items-center gap-3 group">
          <div className="w-10 h-10 rounded-xl bg-teal-deep flex items-center justify-center text-ivory-100 shadow-spatial group-hover:scale-105 transition-transform">
            <Compass className="w-5 h-5 text-accent-orange" />
          </div>
          <div>
            <span className="font-extrabold text-xl tracking-tight text-charcoal-500">
              Urban<span className="text-teal-deep">Mate</span>
            </span>
            <span className="block text-[10px] font-medium tracking-wide uppercase text-charcoal-100">
              Your buddy in every city
            </span>
          </div>
        </Link>

        {/* City Selector Pill */}
        <div className="relative hidden md:block">
          <button
            onClick={() => setCityMenuOpen(!cityMenuOpen)}
            className="flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-sand bg-sand-light/60 hover:bg-sand-light text-xs font-semibold text-charcoal-400 transition"
          >
            <MapPin className="w-3.5 h-3.5 text-accent-orange" />
            <span>{selectedCity}</span>
            <span className="text-[10px] text-charcoal-100">▼</span>
          </button>

          {cityMenuOpen && (
            <div className="absolute top-full left-0 mt-2 w-44 rounded-2xl bg-ivory-50 border border-sand shadow-spatial p-1.5 z-50">
              {cities.map((city) => (
                <button
                  key={city}
                  onClick={() => {
                    onSelectCity?.(city);
                    setCityMenuOpen(false);
                  }}
                  className={`w-full text-left px-3 py-2 rounded-xl text-xs font-medium transition ${
                    selectedCity === city
                      ? 'bg-teal-deep text-ivory-100'
                      : 'text-charcoal-400 hover:bg-sand-light'
                  }`}
                >
                  {city}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Navigation Links */}
        <nav className="hidden lg:flex items-center gap-7 text-xs font-semibold text-charcoal-300">
          <Link
            href="#accommodations"
            className="hover:text-teal-deep transition flex items-center gap-1.5"
          >
            <ShieldCheck className="w-4 h-4 text-teal-deep" />
            Accommodations
          </Link>
          <Link
            href="#services"
            className="hover:text-teal-deep transition flex items-center gap-1.5"
          >
            <UtensilsCrossed className="w-4 h-4 text-accent-orange" />
            Daily Services
          </Link>
          <Link
            href="#transit"
            className="hover:text-teal-deep transition flex items-center gap-1.5"
          >
            <TrainFront className="w-4 h-4 text-teal-deep" />
            Campus Transit
          </Link>
        </nav>

        {/* Action Buttons: AI Buddy & Auth */}
        <div className="flex items-center gap-3">
          <button
            onClick={onOpenBuddy}
            className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-teal-deep hover:bg-teal-subtle text-ivory-100 text-xs font-semibold shadow-spatial hover:shadow-spatial-lg transition active:scale-95"
          >
            <Bot className="w-4 h-4 text-accent-orange animate-pulse" />
            <span>AI Buddy</span>
          </button>

          <button
            onClick={onOpenAuth}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl border border-sand hover:border-charcoal-100 bg-ivory-100 text-xs font-semibold text-charcoal-400 hover:text-charcoal-500 transition"
          >
            <User className="w-4 h-4 text-charcoal-200" />
            <span className="hidden sm:inline">Student Sign In</span>
          </button>
        </div>
      </div>
    </header>
  );
};

