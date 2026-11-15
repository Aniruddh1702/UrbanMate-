'use client';

import React, { useState } from 'react';
import { 
  Radar, 
  Building2, 
  UtensilsCrossed, 
  Navigation2, 
  Sparkles, 
  Bookmark, 
  User, 
  LogOut, 
  CheckCircle2, 
  ChevronDown,
  ShieldAlert,
  GraduationCap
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
    { id: 'overview', label: 'Campus Radar', icon: Radar },
    { id: 'housing', label: 'Scholar Quarters', icon: Building2 },
    { id: 'services', label: 'Campus Concierge', icon: UtensilsCrossed },
    { id: 'transit', label: 'Transit & Safety', icon: Navigation2 },
    { id: 'ai', label: 'MateAI Copilot', icon: Sparkles },
    { id: 'profile', label: 'Scholar ID', icon: GraduationCap },
  ];

  return (
    <header className="sticky top-0 z-50 bg-white/95 backdrop-blur-md border-b border-skyBrand-100 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-15 py-2.5">
          {/* Left: Brand Monogram & Campus Context */}
          <div className="flex items-center gap-3 sm:gap-5">
            <button
              onClick={() => setActiveTab('overview')}
              className="flex items-center gap-2.5 text-left group"
            >
              <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-skyBrand-500 to-lavenderBrand-500 text-white flex items-center justify-center font-heading font-extrabold text-sm shadow-sm group-hover:scale-105 transition-transform">
                U
              </div>
              <div className="flex flex-col">
                <span className="font-heading text-base font-extrabold tracking-tight text-navyText leading-none">
                  UrbanMate
                </span>
                <span className="text-[9px] uppercase font-bold tracking-wider text-skyBrand-600">
                  Campus Habitat OS
                </span>
              </div>
            </button>

            {/* Campus Context Pill */}
            <div className="hidden md:flex items-center gap-2 px-2.5 py-1 bg-skyBrand-50 rounded-full border border-skyBrand-100 text-[11px] text-navyText-600">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
              <span className="font-semibold text-navyText">Bengaluru</span>
              <span className="text-skyBrand-300">•</span>
              <span className="font-medium text-navyText-500 truncate max-w-[200px]">
                {profile?.collegeName?.split(',')[0] || 'Christ University'}
              </span>
            </div>
          </div>

          {/* Center: Desktop Navigation Tabs */}
          <nav className="hidden lg:flex items-center gap-1 bg-skyBrand-50/70 p-1 rounded-2xl border border-skyBrand-100">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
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

          {/* Right: Saved Bookmarks & Profile Menu */}
          <div className="flex items-center gap-2.5">
            <button
              onClick={() => setActiveTab('saved')}
              className={`relative flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold border transition-all ${
                activeTab === 'saved'
                  ? 'bg-skyBrand-500 border-skyBrand-500 text-white shadow-sm'
                  : 'bg-white border-skyBrand-100 text-navyText-700 hover:border-skyBrand-300 shadow-sm'
              }`}
              title="Saved Residences & Services"
            >
              <Bookmark className={`w-3.5 h-3.5 ${activeTab === 'saved' ? 'fill-current text-white' : 'text-skyBrand-500'}`} />
              <span className="hidden sm:inline">Saved</span>
              {savedCount > 0 && (
                <span className={`px-1.5 py-0.2 text-[10px] font-extrabold rounded-full ${activeTab === 'saved' ? 'bg-white text-skyBrand-600' : 'bg-skyBrand-500 text-white'}`}>
                  {savedCount}
                </span>
              )}
            </button>

            {/* Profile Menu Dropdown */}
            <div className="relative">
              <button
                onClick={() => setMenuOpen(!menuOpen)}
                className="flex items-center gap-2 p-1 pl-2 bg-white rounded-xl border border-skyBrand-100 hover:border-skyBrand-300 transition-all shadow-sm"
              >
                <div className="w-7 h-7 rounded-lg bg-skyBrand-100 text-skyBrand-700 font-extrabold text-xs flex items-center justify-center font-heading">
                  {user?.fullName?.charAt(0) || 'S'}
                </div>
                <div className="hidden sm:flex flex-col text-left">
                  <span className="text-xs font-bold text-navyText leading-tight max-w-[100px] truncate">
                    {user?.fullName?.split(' ')[0] || 'Scholar'}
                  </span>
                  <span className="text-[10px] text-emerald-600 font-semibold leading-none flex items-center gap-0.5">
                    <CheckCircle2 className="w-2.5 h-2.5" /> Verified
                  </span>
                </div>
                <ChevronDown className="w-3.5 h-3.5 text-navyText-400 mr-1" />
              </button>

              {menuOpen && (
                <>
                  <div
                    className="fixed inset-0 z-40"
                    onClick={() => setMenuOpen(false)}
                  />
                  <div className="absolute right-0 mt-2 w-56 bg-white rounded-2xl border border-skyBrand-100 shadow-xl py-2 z-50 text-xs animate-in fade-in zoom-in-95 duration-150">
                    <div className="px-4 py-2 border-b border-skyBrand-50">
                      <p className="font-bold text-navyText truncate">{user?.fullName || 'Scholar'}</p>
                      <p className="text-[11px] text-navyText-400 truncate">{user?.email || 'student@urbanmate.app'}</p>
                    </div>

                    <button
                      onClick={() => {
                        setActiveTab('profile');
                        setMenuOpen(false);
                      }}
                      className="w-full text-left px-4 py-2 text-navyText hover:bg-skyBrand-50 font-medium flex items-center gap-2"
                    >
                      <GraduationCap className="w-4 h-4 text-skyBrand-500" />
                      <span>Scholar Passport & ID</span>
                    </button>

                    <button
                      onClick={() => {
                        setActiveTab('saved');
                        setMenuOpen(false);
                      }}
                      className="w-full text-left px-4 py-2 text-navyText hover:bg-skyBrand-50 font-medium flex items-center gap-2"
                    >
                      <Bookmark className="w-4 h-4 text-skyBrand-500" />
                      <span>Shortlisted Stays ({savedCount})</span>
                    </button>

                    <button
                      onClick={() => {
                        setActiveTab('transit');
                        setMenuOpen(false);
                      }}
                      className="w-full text-left px-4 py-2 text-navyText hover:bg-skyBrand-50 font-medium flex items-center gap-2"
                    >
                      <ShieldAlert className="w-4 h-4 text-emerald-500" />
                      <span>Night Safety & Helpline</span>
                    </button>

                    <div className="border-t border-skyBrand-50 my-1" />

                    <button
                      onClick={() => {
                        setMenuOpen(false);
                        onLogout();
                      }}
                      className="w-full text-left px-4 py-2 text-roseBrand-600 hover:bg-roseBrand-50 font-bold flex items-center gap-2"
                    >
                      <LogOut className="w-4 h-4" />
                      <span>Sign Out</span>
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Mobile Subnav Strip */}
        <div className="flex lg:hidden overflow-x-auto py-2 gap-1.5 border-t border-skyBrand-50 no-scrollbar">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap shrink-0 transition-all ${
                  isActive
                    ? 'bg-skyBrand-500 text-white shadow-xs'
                    : 'bg-skyBrand-50/70 text-navyText-600 hover:bg-skyBrand-100'
                }`}
              >
                <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-white' : 'text-navyText-400'}`} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>
      </div>
    </header>
  );
}
