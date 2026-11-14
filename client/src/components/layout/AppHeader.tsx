'use client';

import React, { useState } from 'react';
import { 
  Compass, 
  Home, 
  UtensilsCrossed, 
  Navigation2, 
  Sparkles, 
  Bookmark, 
  User, 
  LogOut, 
  CheckCircle2, 
  ChevronDown 
} from 'lucide-react';
import { UserDTO, StudentProfileDTO } from '@urbanmate/shared';

interface AppHeaderProps {
  user: UserDTO | null;
  profile: StudentProfileDTO | null;
  activeTab: string;
  setActiveTab: (tab: string) => void;
  savedCount: number;
  onLogout: () => void;
}

export default function AppHeader({
  user,
  profile,
  activeTab,
  setActiveTab,
  savedCount,
  onLogout,
}: AppHeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false);

  const navItems = [
    { id: 'overview', label: 'Dashboard', icon: Compass },
    { id: 'housing', label: 'Accommodations', icon: Home },
    { id: 'services', label: 'Daily Services', icon: UtensilsCrossed },
    { id: 'transit', label: 'Campus Transit', icon: Navigation2 },
    { id: 'ai', label: 'AI Buddy', icon: Sparkles },
    { id: 'profile', label: 'My Profile', icon: User },
  ];

  return (
    <header className="sticky top-4 z-40 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-4">
      <div className="bg-white/90 backdrop-blur-xl border border-skyBrand-100/90 rounded-3xl shadow-floating-pill px-4 sm:px-6 h-18 py-2.5 flex items-center justify-between">
        {/* Brand Logo & Campus Context */}
        <div className="flex items-center gap-4 sm:gap-6">
          <button
            onClick={() => setActiveTab('overview')}
            className="flex items-center gap-3 text-left group"
          >
            <div className="w-9 h-9 rounded-2xl bg-gradient-to-tr from-skyBrand-500 to-lavenderBrand-500 text-white flex items-center justify-center font-heading font-extrabold text-base shadow-sm group-hover:scale-105 transition-transform">
              U
            </div>
            <div>
              <span className="font-heading text-lg font-extrabold tracking-tight text-navyText block leading-tight">
                UrbanMate
              </span>
              <span className="text-[10px] uppercase font-sans tracking-wider text-skyBrand-600 font-bold">
                Student Life
              </span>
            </div>
          </button>

          {/* Active Campus Pill */}
          <div className="hidden xl:flex items-center gap-2 px-3 py-1.5 bg-skyBrand-50/80 rounded-full border border-skyBrand-100 text-xs text-navyText-600">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
            <span className="font-semibold text-navyText">Bengaluru</span>
            <span className="text-skyBrand-300">•</span>
            <span className="font-medium text-navyText-500">{profile?.collegeName || 'Christ University Central Campus'}</span>
          </div>
        </div>

        {/* Minimalist Floating Navigation Pills */}
        <nav className="hidden lg:flex items-center gap-1 bg-skyBrand-50/60 p-1 rounded-2xl border border-skyBrand-100/80">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                  isActive
                    ? 'bg-skyBrand-500 text-white shadow-sm'
                    : 'text-navyText-600 hover:text-navyText hover:bg-white'
                }`}
              >
                <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-white' : 'text-navyText-400'}`} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Right Side: Saved Pill & User Profile Menu */}
        <div className="flex items-center gap-3">
          <button
            onClick={() => setActiveTab('saved')}
            className={`relative flex items-center gap-1.5 px-3 py-2 rounded-2xl text-xs font-semibold border transition-all ${
              activeTab === 'saved'
                ? 'bg-skyBrand-500 border-skyBrand-500 text-white shadow-sm'
                : 'bg-white border-skyBrand-100 text-navyText-700 hover:border-skyBrand-300 shadow-sm'
            }`}
            title="Saved Places & Services"
          >
            <Bookmark className={`w-3.5 h-3.5 ${activeTab === 'saved' ? 'fill-current text-white' : 'text-skyBrand-500'}`} />
            <span className="hidden sm:inline">Saved</span>
            {savedCount > 0 && (
              <span className={`px-1.5 py-0.2 text-[10px] font-bold rounded-full ${activeTab === 'saved' ? 'bg-white text-skyBrand-600' : 'bg-skyBrand-500 text-white'}`}>
                {savedCount}
              </span>
            )}
          </button>

          {/* User Profile Dropdown Pill */}
          <div className="relative">
            <button
              onClick={() => setMenuOpen(!menuOpen)}
              className="flex items-center gap-2 pl-2 pr-3 py-1.5 bg-white border border-skyBrand-100 rounded-2xl hover:border-skyBrand-300 transition-all text-left shadow-sm"
            >
              <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-skyBrand-100 to-lavenderBrand-100 text-skyBrand-700 font-bold text-xs flex items-center justify-center">
                {user?.fullName?.charAt(0) || 'S'}
              </div>
              <div className="hidden sm:block">
                <div className="flex items-center gap-1">
                  <span className="text-xs font-bold text-navyText leading-tight truncate max-w-[110px]">
                    {user?.fullName || 'Scholar'}
                  </span>
                  <CheckCircle2 className="w-3.5 h-3.5 text-skyBrand-500 fill-skyBrand-100" />
                </div>
                <span className="text-[10px] text-navyText-400 block font-medium">
                  {profile?.course ? 'Verified Student' : 'Student'}
                </span>
              </div>
              <ChevronDown className="w-3.5 h-3.5 text-navyText-400 ml-1" />
            </button>

            {menuOpen && (
              <div className="absolute right-0 mt-2 w-56 bg-white border border-skyBrand-100 rounded-3xl shadow-modal-serko p-2 z-50 animate-in fade-in zoom-in-95 duration-150">
                <div className="px-3 py-2.5 border-b border-skyBrand-50 mb-1">
                  <p className="text-xs font-bold text-navyText">{user?.fullName}</p>
                  <p className="text-[11px] text-navyText-400 truncate">{user?.email}</p>
                </div>
                <button
                  onClick={() => {
                    setActiveTab('profile');
                    setMenuOpen(false);
                  }}
                  className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-semibold text-navyText-700 hover:bg-skyBrand-50 hover:text-skyBrand-600 rounded-2xl transition-colors text-left"
                >
                  <User className="w-4 h-4 text-skyBrand-500" />
                  <span>Student Profile</span>
                </button>
                <button
                  onClick={() => {
                    setActiveTab('saved');
                    setMenuOpen(false);
                  }}
                  className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-semibold text-navyText-700 hover:bg-skyBrand-50 hover:text-skyBrand-600 rounded-2xl transition-colors text-left"
                >
                  <Bookmark className="w-4 h-4 text-skyBrand-500" />
                  <span>Saved Places ({savedCount})</span>
                </button>
                <div className="border-t border-skyBrand-50 my-1"></div>
                <button
                  onClick={() => {
                    setMenuOpen(false);
                    onLogout();
                  }}
                  className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-bold text-roseBrand-500 hover:bg-roseBrand-50 rounded-2xl transition-colors text-left"
                >
                  <LogOut className="w-4 h-4 text-roseBrand-500" />
                  <span>Sign Out</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Mobile Sub-Navigation Bar */}
      <div className="flex lg:hidden items-center justify-between overflow-x-auto py-2.5 px-3 gap-2 mt-2 bg-white/95 backdrop-blur-md rounded-2xl border border-skyBrand-100 shadow-sm no-scrollbar">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-colors ${
                isActive
                  ? 'bg-skyBrand-500 text-white shadow-sm'
                  : 'text-navyText-600 hover:bg-skyBrand-50'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>
    </header>
  );
}
