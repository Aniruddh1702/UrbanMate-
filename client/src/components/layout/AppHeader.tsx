'use client';

import React from 'react';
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
  const [menuOpen, setMenuOpen] = React.useState(false);

  const navItems = [
    { id: 'overview', label: 'Overview', icon: Compass },
    { id: 'housing', label: 'Housing', icon: Home },
    { id: 'services', label: 'Services', icon: UtensilsCrossed },
    { id: 'transit', label: 'Transit', icon: Navigation2 },
    { id: 'ai', label: 'AI Concierge', icon: Sparkles },
    { id: 'profile', label: 'Dossier', icon: User },
  ];

  return (
    <header className="sticky top-0 z-40 bg-sand-100/95 backdrop-blur-md border-b border-sand-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo & Campus badge */}
          <div className="flex items-center gap-6">
            <button
              onClick={() => setActiveTab('overview')}
              className="flex items-center gap-2.5 text-left group"
            >
              <div className="w-8 h-8 rounded-lg bg-ink text-sand-100 flex items-center justify-center font-serif text-lg font-bold group-hover:bg-terracotta transition-colors">
                U
              </div>
              <div>
                <span className="font-serif text-xl font-bold tracking-tight text-ink block leading-none">
                  UrbanMate
                </span>
                <span className="text-[10px] uppercase font-sans tracking-widest text-ink-500 font-semibold">
                  Student Society
                </span>
              </div>
            </button>

            <div className="hidden md:flex items-center gap-2 px-3 py-1 bg-white border border-sand-300 rounded-full text-xs text-ink-600">
              <span className="w-2 h-2 rounded-full bg-sage-500 animate-pulse"></span>
              <span className="font-medium text-ink-800">Bengaluru</span>
              <span className="text-sand-400">•</span>
              <span>{profile?.collegeName || 'Christ University, SG Palya'}</span>
            </div>
          </div>

          {/* Navigation Links */}
          <nav className="hidden lg:flex items-center gap-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-medium transition-all ${
                    isActive
                      ? 'bg-ink text-sand-100 shadow-sm'
                      : 'text-ink-600 hover:text-ink hover:bg-sand-200'
                  }`}
                >
                  <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-terracotta-300' : 'text-ink-400'}`} />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Right Controls: Bookmarks & User Menu */}
          <div className="flex items-center gap-3">
            <button
              onClick={() => setActiveTab('saved')}
              className={`relative flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                activeTab === 'saved'
                  ? 'bg-terracotta-50 border-terracotta text-terracotta-700'
                  : 'bg-white border-sand-300 text-ink-700 hover:border-sand-400'
              }`}
              title="Saved Residences & Services"
            >
              <Bookmark className="w-3.5 h-3.5 text-terracotta" />
              <span className="hidden sm:inline">Saved</span>
              {savedCount > 0 && (
                <span className="ml-0.5 px-1.5 py-0.2 bg-terracotta text-white text-[10px] font-bold rounded-full">
                  {savedCount}
                </span>
              )}
            </button>

            {/* Profile Dropdown */}
            <div className="relative">
              <button
                onClick={() => setMenuOpen(!menuOpen)}
                className="flex items-center gap-2 pl-2 pr-3 py-1 bg-white border border-sand-300 rounded-lg hover:border-sand-400 transition-colors text-left"
              >
                <div className="w-7 h-7 rounded-md bg-sand-200 text-ink font-serif font-bold text-xs flex items-center justify-center">
                  {user?.fullName?.charAt(0) || 'S'}
                </div>
                <div className="hidden sm:block">
                  <div className="flex items-center gap-1">
                    <span className="text-xs font-semibold text-ink leading-tight truncate max-w-[110px]">
                      {user?.fullName || 'Scholar'}
                    </span>
                    <CheckCircle2 className="w-3 h-3 text-sage-500 fill-sage-100 flex-shrink-0" />
                  </div>
                  <span className="text-[10px] text-ink-400 block leading-none">
                    {profile?.course || 'Verified Student'}
                  </span>
                </div>
                <ChevronDown className="w-3.5 h-3.5 text-ink-400 ml-1" />
              </button>

              {menuOpen && (
                <div className="absolute right-0 mt-2 w-56 bg-white border border-sand-300 rounded-xl shadow-card-hover p-2 z-50">
                  <div className="px-3 py-2 border-b border-sand-200 mb-1">
                    <p className="text-xs font-semibold text-ink">{user?.fullName}</p>
                    <p className="text-[11px] text-ink-400 truncate">{user?.email}</p>
                  </div>
                  <button
                    onClick={() => {
                      setActiveTab('profile');
                      setMenuOpen(false);
                    }}
                    className="w-full flex items-center gap-2 px-3 py-2 text-xs text-ink-700 hover:bg-sand-100 rounded-lg transition-colors text-left"
                  >
                    <User className="w-3.5 h-3.5 text-ink-500" />
                    <span>Student Profile & Dossier</span>
                  </button>
                  <button
                    onClick={() => {
                      setActiveTab('saved');
                      setMenuOpen(false);
                    }}
                    className="w-full flex items-center gap-2 px-3 py-2 text-xs text-ink-700 hover:bg-sand-100 rounded-lg transition-colors text-left"
                  >
                    <Bookmark className="w-3.5 h-3.5 text-ink-500" />
                    <span>Saved Bookmarks ({savedCount})</span>
                  </button>
                  <div className="border-t border-sand-200 my-1"></div>
                  <button
                    onClick={() => {
                      setMenuOpen(false);
                      onLogout();
                    }}
                    className="w-full flex items-center gap-2 px-3 py-2 text-xs text-terracotta hover:bg-terracotta-50 rounded-lg transition-colors text-left font-medium"
                  >
                    <LogOut className="w-3.5 h-3.5 text-terracotta" />
                    <span>Sign Out</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Mobile Sub-Navigation Bar */}
        <div className="flex lg:hidden items-center justify-between overflow-x-auto py-2.5 gap-2 border-t border-sand-200 no-scrollbar">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium whitespace-nowrap transition-colors ${
                  isActive
                    ? 'bg-ink text-sand-100'
                    : 'text-ink-600 hover:bg-sand-200'
                }`}
              >
                <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-terracotta-300' : 'text-ink-400'}`} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>
      </div>
    </header>
  );
}
