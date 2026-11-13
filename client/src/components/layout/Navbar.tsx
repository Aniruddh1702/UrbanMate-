'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Compass,
  MapPin,
  Bot,
  UtensilsCrossed,
  TrainFront,
  ShieldCheck,
  User,
  LayoutDashboard,
  LogOut,
  Menu,
  X,
  ChevronDown,
} from 'lucide-react';
import { UserDTO } from '@urbanmate/shared';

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
  const pathname = usePathname();
  const [cityMenuOpen, setCityMenuOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [currentUser, setCurrentUser] = useState<UserDTO | null>(null);

  const cities = ['Delhi NCR', 'Bengaluru', 'Pune', 'Mumbai', 'Hyderabad'];

  useEffect(() => {
    const checkUser = () => {
      const stored = localStorage.getItem('urbanmate_user');
      if (stored) {
        try {
          setCurrentUser(JSON.parse(stored));
        } catch {
          setCurrentUser(null);
        }
      } else {
        setCurrentUser(null);
      }
    };

    checkUser();
    // Listen for storage events or custom login triggers
    window.addEventListener('storage', checkUser);
    window.addEventListener('auth-changed', checkUser);
    return () => {
      window.removeEventListener('storage', checkUser);
      window.removeEventListener('auth-changed', checkUser);
    };
  }, []);

  const handleSignOut = () => {
    localStorage.removeItem('urbanmate_token');
    localStorage.removeItem('urbanmate_user');
    setCurrentUser(null);
    window.dispatchEvent(new Event('auth-changed'));
  };

  return (
    <header className="sticky top-0 z-40 w-full border-b border-[#E8E4DC] bg-[#FAF8F3]/95 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
        {/* Brand Logo with 3D Spatial Emblem */}
        <div className="flex items-center gap-6">
          <Link href="/" className="flex items-center gap-3 group">
            <div className="w-10 h-10 rounded-2xl bg-[#0D4744] flex items-center justify-center text-white shadow-md group-hover:scale-105 group-hover:rotate-3 transition-transform duration-300">
              <Compass className="w-5 h-5 text-[#E06D3B]" />
            </div>
            <div>
              <div className="flex items-baseline gap-1">
                <span className="font-extrabold text-xl tracking-tight text-[#1A1A1A]">
                  Urban<span className="text-[#0D4744]">Mate</span>
                </span>
                <span className="text-[10px] font-bold text-[#E06D3B] tracking-wider uppercase">
                  Verified
                </span>
              </div>
              <span className="block text-[11px] font-semibold text-[#636363] tracking-normal">
                Your buddy in every new city
              </span>
            </div>
          </Link>

          {/* City Selector Pill */}
          <div className="relative hidden md:block">
            <button
              onClick={() => setCityMenuOpen(!cityMenuOpen)}
              className="flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-[#E8E4DC] bg-white hover:border-[#0D4744] text-xs font-bold text-[#1A1A1A] shadow-sm transition"
            >
              <MapPin className="w-3.5 h-3.5 text-[#E06D3B]" />
              <span>{selectedCity}</span>
              <ChevronDown className="w-3 h-3 text-[#636363]" />
            </button>

            {cityMenuOpen && (
              <div className="absolute top-full left-0 mt-2 w-48 rounded-2xl bg-white border border-[#E8E4DC] shadow-xl p-1.5 z-50 animate-fadeIn">
                <div className="px-3 py-1.5 text-[10px] font-extrabold uppercase tracking-wider text-[#636363] border-b border-stone-100 mb-1">
                  Active College Hubs
                </div>
                {cities.map((city) => (
                  <button
                    key={city}
                    onClick={() => {
                      onSelectCity?.(city);
                      setCityMenuOpen(false);
                    }}
                    className={`w-full text-left px-3 py-2 rounded-xl text-xs font-semibold transition ${
                      selectedCity === city
                        ? 'bg-[#0D4744] text-white shadow-sm'
                        : 'text-[#2E2E2E] hover:bg-[#FAF8F3]'
                    }`}
                  >
                    {city}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Desktop Navigation Links */}
        <nav className="hidden lg:flex items-center gap-8 text-xs font-bold text-[#2E2E2E]">
          <Link
            href="/#accommodations"
            className="hover:text-[#0D4744] transition-colors flex items-center gap-1.5"
          >
            <ShieldCheck className="w-4 h-4 text-[#0D4744]" />
            <span>Verified PGs</span>
          </Link>
          <Link
            href="/#transit"
            className="hover:text-[#0D4744] transition-colors flex items-center gap-1.5"
          >
            <TrainFront className="w-4 h-4 text-[#0D4744]" />
            <span>Campus Transit</span>
          </Link>
          <Link
            href="/#services"
            className="hover:text-[#0D4744] transition-colors flex items-center gap-1.5"
          >
            <UtensilsCrossed className="w-4 h-4 text-[#E06D3B]" />
            <span>Daily Services</span>
          </Link>
          {currentUser && (
            <Link
              href="/dashboard"
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full border transition ${
                pathname === '/dashboard'
                  ? 'bg-[#0D4744] text-white border-[#0D4744]'
                  : 'bg-[#0D4744]/10 text-[#0D4744] border-[#0D4744]/20 hover:bg-[#0D4744]/20'
              }`}
            >
              <LayoutDashboard className="w-3.5 h-3.5" />
              <span>Student Hub</span>
            </Link>
          )}
        </nav>

        {/* Action Buttons: AI Buddy & Auth */}
        <div className="flex items-center gap-3">
          <button
            onClick={onOpenBuddy}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#0D4744] hover:bg-[#093533] text-white text-xs font-bold shadow-md hover:shadow-lg transition-all active:scale-95"
          >
            <Bot className="w-4 h-4 text-[#E06D3B] animate-pulse" />
            <span className="hidden sm:inline">Ask AI Buddy</span>
            <span className="sm:hidden">Buddy</span>
          </button>

          {currentUser ? (
            <div className="flex items-center gap-2">
              <Link
                href="/dashboard"
                className="flex items-center gap-2 px-3 py-1.5 rounded-xl border border-[#E8E4DC] bg-white hover:border-[#0D4744] text-xs font-bold text-[#1A1A1A] shadow-sm transition"
              >
                <div className="w-6 h-6 rounded-full bg-[#0D4744]/10 text-[#0D4744] flex items-center justify-center text-[10px]">
                  {currentUser.fullName?.substring(0, 2).toUpperCase() || 'ST'}
                </div>
                <span className="hidden sm:inline">{currentUser.fullName?.split(' ')[0]}</span>
              </Link>
              <button
                onClick={handleSignOut}
                title="Sign Out"
                className="hidden sm:flex p-2 rounded-xl text-stone-400 hover:text-rose-600 hover:bg-rose-50 transition"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <button
              onClick={onOpenAuth}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#E8E4DC] hover:border-[#0D4744] bg-white text-xs font-bold text-[#1A1A1A] shadow-sm hover:shadow transition"
            >
              <User className="w-4 h-4 text-[#0D4744]" />
              <span className="hidden sm:inline">Student Sign In</span>
              <span className="sm:hidden">Login</span>
            </button>
          )}

          {/* Mobile Menu Toggle Button */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="lg:hidden p-2 rounded-xl border border-[#E8E4DC] bg-white text-[#1A1A1A]"
            aria-label="Toggle Navigation Menu"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Responsive Dropdown Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden bg-white border-b border-[#E8E4DC] px-4 py-4 space-y-3 shadow-xl animate-fadeIn">
          {/* City Selection Mobile */}
          <div className="pb-3 border-b border-stone-100">
            <span className="block text-[10px] font-extrabold uppercase tracking-wider text-[#636363] mb-2">
              Select City
            </span>
            <div className="flex flex-wrap gap-1.5">
              {cities.map((city) => (
                <button
                  key={city}
                  onClick={() => {
                    onSelectCity?.(city);
                    setMobileMenuOpen(false);
                  }}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold ${
                    selectedCity === city
                      ? 'bg-[#0D4744] text-white'
                      : 'bg-[#F5F2EB] text-[#2E2E2E]'
                  }`}
                >
                  {city}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-1">
            <Link
              href="/#accommodations"
              onClick={() => setMobileMenuOpen(false)}
              className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-bold text-[#1A1A1A] hover:bg-[#F5F2EB]"
            >
              <ShieldCheck className="w-4 h-4 text-[#0D4744]" />
              <span>Verified Accommodations</span>
            </Link>
            <Link
              href="/#transit"
              onClick={() => setMobileMenuOpen(false)}
              className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-bold text-[#1A1A1A] hover:bg-[#F5F2EB]"
            >
              <TrainFront className="w-4 h-4 text-[#0D4744]" />
              <span>Campus Transit & Routes</span>
            </Link>
            <Link
              href="/#services"
              onClick={() => setMobileMenuOpen(false)}
              className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-bold text-[#1A1A1A] hover:bg-[#F5F2EB]"
            >
              <UtensilsCrossed className="w-4 h-4 text-[#E06D3B]" />
              <span>Daily Essentials & Food</span>
            </Link>
            <Link
              href="/dashboard"
              onClick={() => setMobileMenuOpen(false)}
              className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-bold bg-[#0D4744]/10 text-[#0D4744]"
            >
              <LayoutDashboard className="w-4 h-4" />
              <span>Student Dashboard</span>
            </Link>
          </div>

          {currentUser ? (
            <div className="pt-3 border-t border-stone-100 flex items-center justify-between">
              <span className="text-xs font-bold text-[#1A1A1A]">{currentUser.fullName}</span>
              <button
                onClick={() => {
                  handleSignOut();
                  setMobileMenuOpen(false);
                }}
                className="text-xs font-bold text-rose-600 flex items-center gap-1"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Sign Out</span>
              </button>
            </div>
          ) : (
            <div className="pt-2">
              <button
                onClick={() => {
                  onOpenAuth?.();
                  setMobileMenuOpen(false);
                }}
                className="w-full py-2.5 rounded-xl bg-[#0D4744] text-white text-xs font-bold"
              >
                Sign In to UrbanMate
              </button>
            </div>
          )}
        </div>
      )}
    </header>
  );
};
