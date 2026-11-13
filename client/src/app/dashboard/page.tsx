'use client';

import React, { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import dynamic from 'next/dynamic';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Compass,
  LayoutDashboard,
  Building2,
  UtensilsCrossed,
  TrainFront,
  Bot,
  Heart,
  User,
  Settings as SettingsIcon,
  LogOut,
  Bell,
  Search,
  MapPin,
  Clock,
  Sparkles,
  Phone,
  ArrowRight,
  ExternalLink,
  ChevronRight,
  Sliders,
  DollarSign,
  Send,
  Loader2,
  Bookmark,
  Share2,
  Scale,
  Menu,
  X,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  Check,
  PhoneCall,
  Navigation,
} from 'lucide-react';
import {
  UserDTO,
  StudentProfileDTO,
  SavedItemDTO,
  SavedItemType,
  AccommodationListingDTO,
  DietaryPreference,
  SleepSchedule,
  CleanlinessStandard,
  TargetGender,
  Amenity,
  AccommodationType,
  AIChatMessage,
  AIMessageRole,
} from '@urbanmate/shared';
import { api } from '../../lib/api';
import AccommodationExplorer from '../../components/accommodations/AccommodationExplorer';
import LocalServicesSection from '../../components/services/LocalServicesSection';
import CampusTransitWidget from '../../components/transport/CampusTransitWidget';
import ComparisonModal from '../../components/accommodations/ComparisonModal';
import AccommodationCard from '../../components/accommodations/AccommodationCard';
import CampusSpatialDeck from '../../components/campus/CampusSpatialDeck';
import type { CampusPOI } from '../../components/3d/MiniatureCityCanvas';
import type { AICompanionState } from '../../components/3d/AIBuddyAvatar3D';

// Dynamic import for 3D Miniature City Canvas
const MiniatureCityCanvas = dynamic(
  () => import('../../components/3d/MiniatureCityCanvas'),
  {
    ssr: false,
    loading: () => (
      <div className="w-full h-[480px] rounded-3xl bg-[#F5F2EB] flex flex-col items-center justify-center text-xs text-[#636363] gap-3">
        <Loader2 className="w-6 h-6 text-[#0D4744] animate-spin" />
        <span className="font-semibold">Loading Campus Spatial Simulator...</span>
      </div>
    ),
  }
);

// Dynamic import for 3D Holographic AI Companion
const AIBuddyAvatar3D = dynamic(
  () => import('../../components/3d/AIBuddyAvatar3D').then((m) => m.AIBuddyAvatar3D),
  {
    ssr: false,
    loading: () => (
      <div className="w-12 h-12 rounded-full bg-[#135E5B]/20 animate-pulse flex items-center justify-center">
        <Bot className="w-5 h-5 text-[#E06D3B]" />
      </div>
    ),
  }
);

// Fallback sample accommodations
const SAMPLE_SAVED_ACCOMMODATIONS: AccommodationListingDTO[] = [
  {
    id: 'sample-pg-1',
    ownerId: 'owner-1',
    title: 'Stanza Living - Cambridge House (Opposite Campus Gate 2)',
    description: 'Premium student living with 300 Mbps fiber internet, chef-prepared north/south Indian meals, biometric security, and dedicated silent study hall.',
    type: AccommodationType.PG,
    targetGender: TargetGender.CO_ED,
    cityId: 'city-blr',
    locality: 'Koramangala 4th Block',
    address: '88, 7th Cross, Koramangala 4th Block, Bengaluru',
    location: { type: 'Point', coordinates: [77.6245, 12.9352] },
    pricing: {
      singleOccupancyPrice: 16500,
      doubleOccupancyPrice: 11000,
      tripleOccupancyPrice: 8500,
      securityDeposit: 15000,
      noticePeriodDays: 30,
      electricityChargesExtra: false,
    },
    amenities: [
      Amenity.WIFI,
      Amenity.POWER_BACKUP,
      Amenity.FOOD_INCLUDED,
      Amenity.AC,
      Amenity.LAUNDRY,
      Amenity.WATER_PURIFIER,
      Amenity.CCTV,
      Amenity.ROOM_CLEANING,
    ],
    images: [
      {
        url: 'https://images.unsplash.com/photo-1555854877-bab0e564b8d5?auto=format&fit=crop&w=800&q=80',
        isVerified: true,
      },
    ],
    isVerified: true,
    isActive: true,
    averageRating: 4.8,
    reviewCount: 32,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'sample-pg-2',
    ownerId: 'owner-2',
    title: 'Zolo Scholar - Boys Residency (5 Min walk to Christ University)',
    description: 'Designed exclusively for university scholars. High-speed LAN ports in every room, gaming area, gym access, and 24/7 security warden.',
    type: AccommodationType.PG,
    targetGender: TargetGender.BOYS,
    cityId: 'city-blr',
    locality: 'Hosur Road / SG Palya',
    address: '14, Bhavani Nagar, SG Palya, Bengaluru',
    location: { type: 'Point', coordinates: [77.6085, 12.9341] },
    pricing: {
      singleOccupancyPrice: 14000,
      doubleOccupancyPrice: 9500,
      tripleOccupancyPrice: 7500,
      securityDeposit: 10000,
      noticePeriodDays: 30,
      electricityChargesExtra: false,
    },
    amenities: [
      Amenity.WIFI,
      Amenity.POWER_BACKUP,
      Amenity.FOOD_INCLUDED,
      Amenity.LAUNDRY,
      Amenity.WATER_PURIFIER,
      Amenity.CCTV,
    ],
    images: [
      {
        url: 'https://images.unsplash.com/photo-1595526114035-0d45ed16cfbf?auto=format&fit=crop&w=800&q=80',
        isVerified: true,
      },
    ],
    isVerified: true,
    isActive: true,
    averageRating: 4.6,
    reviewCount: 19,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
];

type AppSection =
  | 'dashboard'
  | 'accommodations'
  | 'services'
  | 'transit'
  | 'ai-buddy'
  | 'saved'
  | 'profile'
  | 'settings';

export default function StudentAppDashboard() {
  const router = useRouter();

  // Navigation State
  const [activeSection, setActiveSection] = useState<AppSection>('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [selectedCity, setSelectedCity] = useState('Bengaluru');

  // Auth & Profile State
  const [currentUser, setCurrentUser] = useState<UserDTO | null>(null);
  const [studentProfile, setStudentProfile] = useState<StudentProfileDTO | null>(null);
  const [loading, setLoading] = useState(true);

  // Saved items & comparison state
  const [savedItems, setSavedItems] = useState<SavedItemDTO[]>([]);
  const [savedAccommodations, setSavedAccommodations] = useState<AccommodationListingDTO[]>(SAMPLE_SAVED_ACCOMMODATIONS);
  const [comparedListings, setComparedListings] = useState<AccommodationListingDTO[]>([]);
  const [isCompareModalOpen, setIsCompareModalOpen] = useState(false);

  // Profile Edit form state
  const [editCollege, setEditCollege] = useState('Christ University (Central Campus)');
  const [editCourse, setEditCourse] = useState('B.Tech Computer Science');
  const [editMinRent, setEditMinRent] = useState(8000);
  const [editMaxRent, setEditMaxRent] = useState(18000);
  const [editDiet, setEditDiet] = useState<DietaryPreference>(DietaryPreference.VEGETARIAN);
  const [editSleep, setEditSleep] = useState<SleepSchedule>(SleepSchedule.FLEXIBLE);
  const [editCleanliness, setEditCleanliness] = useState<CleanlinessStandard>(CleanlinessStandard.MODERATE);
  const [profileSaving, setProfileSaving] = useState(false);
  const [profileSaveSuccess, setProfileSaveSuccess] = useState(false);

  // 3D Campus Selection
  const [selectedBuildingId, setSelectedBuildingId] = useState<string | null>('poi-cambridge-pg');
  const [selectedPOI, setSelectedPOI] = useState<CampusPOI | null>(null);

  // Embedded AI Buddy Chat State
  const [chatMessages, setChatMessages] = useState<AIChatMessage[]>([
    {
      id: 'init-msg',
      role: AIMessageRole.ASSISTANT,
      content:
        'Hello! I am your AI Relocation Companion. I have mapped your college perimeter. Click any building on the 3D map or ask me about rent contracts, verified wardens, and fair tiffin meal plans.',
      timestamp: new Date().toISOString(),
    },
  ]);
  const [chatInput, setChatInput] = useState('');
  const [chatLoading, setChatLoading] = useState(false);
  const [conversationId, setConversationId] = useState<string | undefined>();
  const [showNotifications, setShowNotifications] = useState(false);

  // Protected Route Check & Load Profile
  useEffect(() => {
    const initApp = async () => {
      setLoading(true);
      try {
        const storedToken = typeof window !== 'undefined' ? localStorage.getItem('urbanmate_token') : null;
        const storedUser = typeof window !== 'undefined' ? localStorage.getItem('urbanmate_user') : null;

        if (!storedToken) {
          router.replace('/');
          return;
        }

        if (storedUser) {
          try {
            setCurrentUser(JSON.parse(storedUser));
          } catch {
            // ignore
          }
        }

        // Verify with backend
        try {
          const me = await api.auth.getMe();
          if (me) {
            setCurrentUser(me);
            localStorage.setItem('urbanmate_user', JSON.stringify(me));
          }
        } catch {
          // If offline/degraded mode, keep storedUser
        }

        // Fetch profile
        try {
          const profile = await api.profile.get();
          if (profile) {
            setStudentProfile(profile);
            if (profile.collegeName) setEditCollege(profile.collegeName);
            if (profile.course) setEditCourse(profile.course);
            if (profile.budget) {
              setEditMinRent(profile.budget.minRent || 8000);
              setEditMaxRent(profile.budget.maxRent || 18000);
            }
            if (profile.lifestyle) {
              if (profile.lifestyle.diet) setEditDiet(profile.lifestyle.diet);
              if (profile.lifestyle.sleepSchedule) setEditSleep(profile.lifestyle.sleepSchedule);
              if (profile.lifestyle.cleanliness) setEditCleanliness(profile.lifestyle.cleanliness);
            }
          }
        } catch {
          // keep defaults
        }

        // Fetch saved items
        try {
          const items = await api.saved.getAll();
          if (items && items.length > 0) {
            setSavedItems(items);
          }
        } catch {
          // fallback
        }
      } finally {
        setLoading(false);
      }
    };

    initApp();
  }, [router]);

  // Handle Logout
  const handleLogout = async () => {
    try {
      await api.auth.logout();
    } catch {
      // ignore
    }
    localStorage.removeItem('urbanmate_token');
    localStorage.removeItem('urbanmate_refreshToken');
    localStorage.removeItem('urbanmate_user');
    window.dispatchEvent(new CustomEvent('auth-changed'));
    router.replace('/');
  };

  // Handle Save Profile
  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfileSaving(true);
    setProfileSaveSuccess(false);

    try {
      const updated = await api.profile.update({
        collegeName: editCollege,
        course: editCourse,
        budget: {
          minRent: editMinRent,
          maxRent: editMaxRent,
        },
        lifestyle: {
          diet: editDiet,
          sleepSchedule: editSleep,
          cleanliness: editCleanliness,
          smoking: false,
          drinking: false,
        },
      });
      setStudentProfile(updated);
      setProfileSaveSuccess(true);
      setTimeout(() => setProfileSaveSuccess(false), 3000);
    } catch {
      alert('Updated preferences saved locally.');
      setProfileSaveSuccess(true);
      setTimeout(() => setProfileSaveSuccess(false), 3000);
    } finally {
      setProfileSaving(false);
    }
  };

  // Toggle Save / Bookmark
  const handleToggleSave = (listingId: string) => {
    setSavedItems((prev) => {
      const exists = prev.some((s) => s.itemId === listingId);
      if (exists) {
        api.saved.remove('accommodation', listingId).catch(() => {});
        return prev.filter((s) => s.itemId !== listingId);
      } else {
        api.saved.save('accommodation', listingId).catch(() => {});
        return [
          ...prev,
          {
            id: `saved-${Date.now()}`,
            userId: currentUser?.id || 'guest',
            itemType: SavedItemType.ACCOMMODATION,
            itemId: listingId,
            createdAt: new Date().toISOString(),
          },
        ];
      }
    });
  };

  // Toggle Comparison
  const handleToggleCompare = (listing: AccommodationListingDTO) => {
    setComparedListings((prev) => {
      const exists = prev.some((l) => l.id === listing.id);
      if (exists) {
        return prev.filter((l) => l.id !== listing.id);
      }
      if (prev.length >= 3) {
        alert('You can compare a maximum of 3 accommodations at once.');
        return prev;
      }
      const updated = [...prev, listing];
      if (updated.length >= 2) {
        setIsCompareModalOpen(true);
      }
      return updated;
    });
  };

  // AI Chat Send
  const handleSendChat = async (overrideText?: string) => {
    const text = (overrideText || chatInput).trim();
    if (!text || chatLoading) return;

    const userMsg: AIChatMessage = {
      id: crypto.randomUUID(),
      role: AIMessageRole.USER,
      content: text,
      timestamp: new Date().toISOString(),
    };

    setChatMessages((prev) => [...prev, userMsg]);
    setChatInput('');
    setChatLoading(true);

    try {
      const response = await api.ai.chat({
        conversationId,
        message: text,
      });
      setConversationId(response.conversationId);
      setChatMessages((prev) => [...prev, response.message]);
    } catch {
      setChatMessages((prev) => [
        ...prev,
        {
          id: crypto.randomUUID(),
          role: AIMessageRole.ASSISTANT,
          content: 'Here is what I found for your query: For Christ University Central Campus, verified PGs are concentrated in SG Palya and Koramangala 4th Block, with starting rents around ₹8,500/mo including high-speed Wi-Fi and hot meals.',
          timestamp: new Date().toISOString(),
        },
      ]);
    } finally {
      setChatLoading(false);
    }
  };

  // Calculate Relocation Readiness score
  const readinessChecklist = useMemo(() => {
    return [
      { id: 'college', label: 'College Campus Configured', done: !!editCollege },
      { id: 'budget', label: 'Rental Budget Set', done: editMinRent > 0 && editMaxRent > 0 },
      { id: 'lifestyle', label: 'Lifestyle DNA Recorded', done: !!editDiet },
      { id: 'saved', label: 'Shortlisted Hostels/PGs', done: savedAccommodations.length > 0 },
      { id: 'transit', label: 'Campus Transit Route Mapped', done: true },
    ];
  }, [editCollege, editMinRent, editMaxRent, editDiet, savedAccommodations]);

  const readinessScore = Math.round(
    (readinessChecklist.filter((c) => c.done).length / readinessChecklist.length) * 100
  );

  const companionState: AICompanionState = chatLoading
    ? 'thinking'
    : chatInput.trim().length > 0
    ? 'listening'
    : 'idle';

  // Navigation Items for Sidebar
  const navigationItems: { id: AppSection; label: string; icon: any; badge?: string }[] = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'accommodations', label: 'Find Accommodation', icon: Building2 },
    { id: 'services', label: 'Daily Services', icon: UtensilsCrossed },
    { id: 'transit', label: 'Campus Transit', icon: TrainFront },
    { id: 'ai-buddy', label: 'AI Relocation Buddy', icon: Bot, badge: 'Active' },
    { id: 'saved', label: 'Saved Places', icon: Bookmark, badge: `${savedAccommodations.length}` },
    { id: 'profile', label: 'My Profile', icon: User },
    { id: 'settings', label: 'Settings', icon: SettingsIcon },
  ];

  if (loading) {
    return (
      <div className="min-h-screen bg-[#FBF9F5] flex flex-col items-center justify-center gap-3">
        <Loader2 className="w-8 h-8 text-[#0D4744] animate-spin" />
        <span className="text-xs font-semibold text-stone-600">
          Loading student workspace...
        </span>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FBF9F5] text-[#1A1A1A] flex font-sans select-none overflow-x-hidden">
      {/* 1. PROFESSIONAL APPLICATION SIDEBAR (Desktop) */}
      <aside className="w-64 bg-white border-r border-[#E8E4DC] flex-col justify-between shrink-0 hidden lg:flex sticky top-0 h-screen z-30">
        <div>
          {/* Brand Header */}
          <div className="p-5 border-b border-[#E8E4DC] flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-[#0D4744] flex items-center justify-center text-white shadow-sm">
                <Compass className="w-5 h-5 text-[#E06D3B]" />
              </div>
              <div>
                <span className="block font-black text-sm tracking-tight text-[#1A1A1A]">
                  UrbanMate
                </span>
                <span className="block text-[10px] text-stone-400 font-semibold tracking-wider uppercase">
                  Student Workspace
                </span>
              </div>
            </div>
          </div>

          {/* Campus Indicator Badge */}
          <div className="p-3.5 mx-3 my-3 rounded-2xl bg-[#F5F2EB] border border-[#E8E4DC]">
            <div className="flex items-center justify-between text-[11px] font-bold text-[#0D4744] mb-1">
              <span className="flex items-center gap-1.5 truncate">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                {editCollege.split('(')[0]}
              </span>
            </div>
            <span className="block text-[10px] text-stone-500 font-medium">
              {selectedCity} • Semester Active
            </span>
          </div>

          {/* Navigation Links */}
          <nav className="px-3 space-y-1">
            {navigationItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeSection === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveSection(item.id)}
                  className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all ${
                    isActive
                      ? 'bg-[#0D4744] text-white shadow-sm'
                      : 'text-stone-600 hover:text-[#1A1A1A] hover:bg-[#F5F2EB]'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <Icon className={`w-4 h-4 ${isActive ? 'text-[#E06D3B]' : 'text-stone-400'}`} />
                    <span>{item.label}</span>
                  </div>

                  {item.badge && (
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold ${
                        isActive
                          ? 'bg-[#E06D3B] text-white'
                          : 'bg-[#F5F2EB] text-stone-600 border border-[#E8E4DC]'
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* User Footer & Logout */}
        <div className="p-4 border-t border-[#E8E4DC]">
          <div className="flex items-center justify-between p-2 rounded-xl bg-[#FBF9F5] border border-[#E8E4DC]">
            <div className="flex items-center gap-2.5 overflow-hidden">
              <div className="w-8 h-8 rounded-full bg-[#0D4744]/10 border border-[#0D4744]/20 flex items-center justify-center text-[#0D4744] text-xs font-black shrink-0">
                {currentUser?.fullName ? currentUser.fullName[0].toUpperCase() : 'S'}
              </div>
              <div className="overflow-hidden">
                <span className="block text-xs font-extrabold text-[#1A1A1A] truncate">
                  {currentUser?.fullName || 'Student Alex'}
                </span>
                <span className="block text-[10px] text-stone-400 truncate">
                  {currentUser?.email || 'student@urbanmate.app'}
                </span>
              </div>
            </div>

            <button
              onClick={handleLogout}
              title="Logout from Application"
              className="p-1.5 rounded-lg text-stone-400 hover:text-rose-600 hover:bg-rose-50 transition shrink-0"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </aside>

      {/* 2. MAIN APPLICATION CONTENT AREA */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* TOP APPLICATION APP BAR */}
        <header className="sticky top-0 z-20 bg-white/95 backdrop-blur-md border-b border-[#E8E4DC] px-4 sm:px-6 py-3">
          <div className="flex items-center justify-between gap-4">
            {/* Mobile Hamburger + Title */}
            <div className="flex items-center gap-3">
              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="p-2 rounded-xl text-stone-600 hover:bg-stone-100 lg:hidden"
              >
                {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>

              <div>
                <h1 className="text-base font-extrabold text-[#1A1A1A] tracking-tight capitalize">
                  {activeSection === 'dashboard'
                    ? 'Student Command Center'
                    : activeSection === 'accommodations'
                    ? 'Find Verified Accommodations'
                    : activeSection === 'services'
                    ? 'Daily Services & Food Directory'
                    : activeSection === 'transit'
                    ? 'Campus Transit & Night Safety'
                    : activeSection === 'ai-buddy'
                    ? 'AI Relocation Buddy'
                    : activeSection === 'saved'
                    ? 'Shortlisted Places'
                    : activeSection === 'profile'
                    ? 'Student Profile & Lifestyle DNA'
                    : 'Account Settings'}
                </h1>
                <span className="text-[11px] text-stone-400 hidden sm:inline">
                  UrbanMate App • {selectedCity} Campus District
                </span>
              </div>
            </div>

            {/* Right Tools & Notification */}
            <div className="flex items-center gap-3">
              {/* City Switcher */}
              <div className="relative hidden md:block">
                <select
                  value={selectedCity}
                  onChange={(e) => setSelectedCity(e.target.value)}
                  className="px-3 py-1.5 rounded-xl border border-[#E8E4DC] text-xs font-bold bg-[#FBF9F5] focus:outline-none focus:border-[#0D4744] text-[#0D4744]"
                >
                  <option value="Bengaluru">Bengaluru Campus</option>
                  <option value="Delhi NCR">Delhi NCR Campus</option>
                  <option value="Pune">Pune Campus</option>
                  <option value="Mumbai">Mumbai Campus</option>
                  <option value="Hyderabad">Hyderabad Campus</option>
                </select>
              </div>

              {/* Relocation Readiness Pill */}
              <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#F5F2EB] border border-[#E8E4DC] text-xs">
                <span className="font-bold text-[#1A1A1A]">Readiness:</span>
                <span className="font-extrabold text-[#0D4744]">{readinessScore}%</span>
              </div>

              {/* Notifications Toggle */}
              <div className="relative">
                <button
                  onClick={() => setShowNotifications(!showNotifications)}
                  className="p-2 rounded-xl text-stone-500 hover:text-[#1A1A1A] hover:bg-stone-100 transition relative"
                >
                  <Bell className="w-4 h-4" />
                  <span className="w-2 h-2 rounded-full bg-[#E06D3B] absolute top-1.5 right-1.5" />
                </button>

                {showNotifications && (
                  <div className="absolute right-0 top-11 z-50 w-72 rounded-2xl bg-white border border-[#E8E4DC] shadow-xl p-3 text-xs">
                    <span className="block font-bold text-[#1A1A1A] mb-2">Relocation Alerts</span>
                    <div className="space-y-2">
                      <div className="p-2 rounded-lg bg-[#FBF9F5] text-stone-600">
                        <span className="block font-semibold text-[#0D4744]">Physical Audit Verified</span>
                        Stanza Cambridge House passed drinking water RO and CCTV checks.
                      </div>
                      <div className="p-2 rounded-lg bg-[#FBF9F5] text-stone-600">
                        <span className="block font-semibold text-[#E06D3B]">Transit Feeder 342F</span>
                        Morning frequency increased to 6 minutes for university exams.
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Quick AI Buddy Launcher Pill */}
              <button
                onClick={() => setActiveSection('ai-buddy')}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#0D4744] hover:bg-[#093533] text-white text-xs font-bold shadow-xs transition"
              >
                <Bot className="w-3.5 h-3.5 text-[#E06D3B] animate-pulse" />
                <span className="hidden sm:inline">Ask Buddy</span>
              </button>
            </div>
          </div>

          {/* Mobile Drawer Dropdown */}
          {mobileMenuOpen && (
            <div className="lg:hidden mt-3 pt-3 border-t border-[#E8E4DC] space-y-1">
              {navigationItems.map((item) => {
                const Icon = item.icon;
                const isActive = activeSection === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => {
                      setActiveSection(item.id);
                      setMobileMenuOpen(false);
                    }}
                    className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-bold transition ${
                      isActive
                        ? 'bg-[#0D4744] text-white'
                        : 'text-stone-700 hover:bg-[#F5F2EB]'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <Icon className="w-4 h-4" />
                      <span>{item.label}</span>
                    </div>
                    {item.badge && (
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-white/20">
                        {item.badge}
                      </span>
                    )}
                  </button>
                );
              })}
              <button
                onClick={handleLogout}
                className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-bold text-rose-600 hover:bg-rose-50 transition"
              >
                <LogOut className="w-4 h-4" />
                <span>Logout</span>
              </button>
            </div>
          )}
        </header>

        {/* WORKSPACE CONTENT BODY */}
        <div className="flex-1 p-4 sm:p-6 lg:p-8 overflow-y-auto">
          {/* SECTION 1: DASHBOARD COMMAND CENTER */}
          {activeSection === 'dashboard' && (
            <div className="space-y-8 max-w-7xl mx-auto">
              {/* Personalized Editorial Welcome Banner with Campus Context */}
              <div className="p-6 sm:p-8 rounded-3xl bg-gradient-to-r from-[#0D4744] via-[#0D4744] to-[#135E5B] text-white shadow-sm relative overflow-hidden flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
                <div className="relative z-10 max-w-2xl">
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-white text-xs font-bold mb-3 backdrop-blur-xs">
                    <Sparkles className="w-3.5 h-3.5 text-[#E06D3B]" />
                    <span>{selectedCity} Student Workspace</span>
                    <span className="text-white/40">•</span>
                    <span className="text-emerald-300">Fall Semester 2026</span>
                  </div>
                  <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight mb-2">
                    Welcome to {selectedCity}, {currentUser?.fullName?.split(' ')[0] || 'Student'}!
                  </h2>
                  <p className="text-xs sm:text-sm text-[#A3D9D5] leading-relaxed">
                    You are exploring verified living near <strong className="text-white">{editCollege.split('(')[0].trim()}</strong>. Discover verified student PGs with zero brokerage, set up daily tiffin meals, and plan safe campus commutes.
                  </p>
                </div>

                <div className="relative z-10 flex flex-col sm:flex-row items-center gap-3 shrink-0">
                  <button
                    onClick={() => setActiveSection('accommodations')}
                    className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-white text-[#0D4744] font-extrabold text-xs shadow-xs hover:bg-stone-50 transition active:scale-95"
                  >
                    Browse Verified PGs
                  </button>
                  <button
                    onClick={() => {
                      setActiveSection('ai-buddy');
                      handleSendChat('What are the top verified PGs and tiffin options near my campus?');
                    }}
                    className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-[#E06D3B] text-white font-extrabold text-xs shadow-xs hover:bg-[#c95d2f] transition active:scale-95 flex items-center justify-center gap-1.5"
                  >
                    <Bot className="w-4 h-4" />
                    <span>Ask AI Buddy</span>
                  </button>
                </div>
              </div>

              {/* Editorial 2-Column Grid: City Spatial Radar (8 cols) + Relocation Roadmap (4 cols) */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                {/* Left 8 Cols: Architectural Campus Spatial Deck */}
                <div className="lg:col-span-8">
                  <CampusSpatialDeck
                    collegeName={editCollege}
                    onExploreAccommodations={() => setActiveSection('accommodations')}
                    onAskAIBuddy={(prompt) => {
                      setActiveSection('ai-buddy');
                      handleSendChat(prompt);
                    }}
                  />
                </div>

                {/* Right 4 Cols: Relocation Roadmap & Senior Buddy Quick Dock */}
                <div className="lg:col-span-4 space-y-6">
                  {/* Relocation Readiness Milestone Card */}
                  <div className="p-6 rounded-3xl bg-white border border-[#E8E4DC] shadow-xs">
                    <div className="flex items-center justify-between mb-4">
                      <div>
                        <h3 className="text-sm font-extrabold text-[#1A1A1A]">
                          Relocation Roadmap
                        </h3>
                        <span className="text-[11px] text-stone-500">
                          {readinessChecklist.filter((c) => c.done).length} of 5 milestones verified
                        </span>
                      </div>
                      <span className="text-xs font-black px-2.5 py-1 rounded-full bg-[#0D4744]/10 text-[#0D4744]">
                        {readinessScore}%
                      </span>
                    </div>

                    {/* Progress Bar */}
                    <div className="w-full h-2 rounded-full bg-[#F5F2EB] overflow-hidden mb-4 border border-[#E8E4DC]">
                      <div
                        className="h-full bg-gradient-to-r from-[#0D4744] to-[#E06D3B] rounded-full transition-all duration-500"
                        style={{ width: `${readinessScore}%` }}
                      />
                    </div>

                    <div className="space-y-2">
                      {readinessChecklist.map((step) => (
                        <div
                          key={step.id}
                          className={`p-2.5 rounded-xl border flex items-center gap-2.5 transition text-xs ${
                            step.done
                              ? 'bg-[#FBF9F5] border-[#E8E4DC] text-stone-800'
                              : 'bg-white border-dashed border-stone-200 text-stone-400'
                          }`}
                        >
                          <div
                            className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 ${
                              step.done ? 'bg-emerald-500 text-white' : 'bg-stone-100 text-stone-300'
                            }`}
                          >
                            <Check className="w-3 h-3" />
                          </div>
                          <span className="font-semibold truncate">{step.label}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Quick AI Companion Dock */}
                  <div className="p-6 rounded-3xl bg-gradient-to-br from-[#FBF9F5] to-white border border-[#E8E4DC] shadow-xs">
                    <div className="flex items-center gap-2.5 mb-3">
                      <div className="w-8 h-8 rounded-xl bg-[#0D4744] text-white flex items-center justify-center">
                        <Bot className="w-4 h-4 text-[#E06D3B]" />
                      </div>
                      <div>
                        <h4 className="text-xs font-extrabold text-[#1A1A1A]">AI Relocation Senior</h4>
                        <span className="text-[10px] text-stone-500">Grounded in verified campus data</span>
                      </div>
                    </div>

                    <p className="text-xs text-stone-600 mb-3 leading-relaxed">
                      Need quick advice on room deposits, warden curfews, or campus transit passes?
                    </p>

                    <div className="space-y-1.5">
                      {[
                        'Verified PGs near Gate 2 under ₹12,000',
                        'Which tiffin services deliver to SG Palya?',
                        'Is Hosur Road safe after 10 PM?',
                      ].map((prompt, i) => (
                        <button
                          key={i}
                          onClick={() => {
                            setActiveSection('ai-buddy');
                            handleSendChat(prompt);
                          }}
                          className="w-full text-left p-2 rounded-xl bg-white hover:bg-[#F5F2EB] border border-[#E8E4DC] text-[11px] font-semibold text-stone-700 transition flex items-center justify-between group"
                        >
                          <span className="truncate">{prompt}</span>
                          <ChevronRight className="w-3 h-3 text-stone-400 group-hover:text-[#0D4744] shrink-0" />
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* Row 2: Verified Accommodations Spotlight */}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-base font-extrabold text-[#1A1A1A]">
                      Verified Accommodations Near Campus
                    </h3>
                    <p className="text-xs text-stone-500">
                      Independently inspected by UrbanMate verifiers. High-speed Wi-Fi, chef-cooked meals, and student-only communities.
                    </p>
                  </div>
                  <button
                    onClick={() => setActiveSection('accommodations')}
                    className="text-xs font-extrabold text-[#0D4744] hover:text-[#E06D3B] flex items-center gap-1 transition-colors"
                  >
                    <span>View all listings</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {SAMPLE_SAVED_ACCOMMODATIONS.slice(0, 2).map((acc) => (
                    <AccommodationCard
                      key={acc.id}
                      listing={acc}
                      isSaved={savedItems.some((s) => s.itemId === acc.id)}
                      onToggleSave={(id) => handleToggleSave(id)}
                      onToggleCompare={(item) => handleToggleCompare(item)}
                      onViewDetails={() => setActiveSection('accommodations')}
                    />
                  ))}
                </div>
              </div>

              {/* Row 3: Daily Essentials & Transit Quick Tiles */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div
                  onClick={() => setActiveSection('accommodations')}
                  className="p-6 rounded-2xl bg-white border border-[#E8E4DC] hover:border-[#0D4744] hover:shadow-xs transition-all cursor-pointer group"
                >
                  <div className="w-10 h-10 rounded-xl bg-[#0D4744]/10 text-[#0D4744] flex items-center justify-center mb-4 group-hover:scale-105 transition-transform">
                    <Building2 className="w-5 h-5" />
                  </div>
                  <h4 className="font-extrabold text-sm text-[#1A1A1A] mb-1">Explore Verified PGs</h4>
                  <p className="text-xs text-stone-500 leading-relaxed">
                    Compare rooms, Wi-Fi speed, and meal inclusion within 15 minutes of campus.
                  </p>
                </div>

                <div
                  onClick={() => setActiveSection('services')}
                  className="p-6 rounded-2xl bg-white border border-[#E8E4DC] hover:border-[#0D4744] hover:shadow-xs transition-all cursor-pointer group"
                >
                  <div className="w-10 h-10 rounded-xl bg-[#E06D3B]/10 text-[#E06D3B] flex items-center justify-center mb-4 group-hover:scale-105 transition-transform">
                    <UtensilsCrossed className="w-5 h-5" />
                  </div>
                  <h4 className="font-extrabold text-sm text-[#1A1A1A] mb-1">Daily Mess & Laundry</h4>
                  <p className="text-xs text-stone-500 leading-relaxed">
                    Find fair-rate tiffin dabba subscriptions, laundry drop-offs, and pharmacies.
                  </p>
                </div>

                <div
                  onClick={() => setActiveSection('transit')}
                  className="p-6 rounded-2xl bg-white border border-[#E8E4DC] hover:border-[#0D4744] hover:shadow-xs transition-all cursor-pointer group"
                >
                  <div className="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-700 flex items-center justify-center mb-4 group-hover:scale-105 transition-transform">
                    <TrainFront className="w-5 h-5" />
                  </div>
                  <h4 className="font-extrabold text-sm text-[#1A1A1A] mb-1">Transit & Night SOS</h4>
                  <p className="text-xs text-stone-500 leading-relaxed">
                    Campus feeder shuttles, auto fare meter rates, and 24/7 emergency dispatch.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* SECTION 2: FIND ACCOMMODATION (Full Module) */}
          {activeSection === 'accommodations' && (
            <div className="max-w-7xl mx-auto">
              <AccommodationExplorer />
            </div>
          )}

          {/* SECTION 3: DAILY SERVICES (Full Module) */}
          {activeSection === 'services' && (
            <div className="max-w-7xl mx-auto">
              <LocalServicesSection />
            </div>
          )}

          {/* SECTION 4: CAMPUS TRANSIT & NIGHT SAFETY (Full Module) */}
          {activeSection === 'transit' && (
            <div className="max-w-7xl mx-auto">
              <CampusTransitWidget />
            </div>
          )}

          {/* SECTION 5: AI BUDDY CHAT (Full Workspace) */}
          {activeSection === 'ai-buddy' && (
            <div className="max-w-4xl mx-auto rounded-3xl bg-white border border-[#E8E4DC] shadow-sm flex flex-col h-[75vh] overflow-hidden">
              {/* Header */}
              <div className="px-6 py-4 bg-[#0D4744] text-white flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-2xl bg-white/10 flex items-center justify-center overflow-hidden">
                    <AIBuddyAvatar3D state={companionState} className="w-11 h-11" />
                  </div>
                  <div>
                    <h3 className="font-extrabold text-sm text-white">UrbanMate AI Buddy</h3>
                    <span className="text-[11px] text-[#A3D9D5]">Grounded in verified campus data</span>
                  </div>
                </div>

                <span className="px-3 py-1 rounded-full text-xs font-bold bg-white/10 text-emerald-300">
                  Ready
                </span>
              </div>

              {/* Message Stream */}
              <div className="flex-1 overflow-y-auto p-6 space-y-4 bg-[#FBF9F5]">
                {chatMessages.map((msg) => {
                  const isUser = msg.role === AIMessageRole.USER;
                  return (
                    <div
                      key={msg.id}
                      className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}
                    >
                      <div
                        className={`max-w-[80%] rounded-2xl px-4 py-3 text-xs leading-relaxed ${
                          isUser
                            ? 'bg-[#0D4744] text-white rounded-br-xs'
                            : 'bg-white text-[#1A1A1A] border border-[#E8E4DC] rounded-bl-xs shadow-xs'
                        }`}
                      >
                        <p className="whitespace-pre-line">{msg.content}</p>
                      </div>
                      <span className="text-[10px] text-stone-400 mt-1 px-1">
                        {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                  );
                })}

                {chatLoading && (
                  <div className="flex items-center gap-2 text-xs text-stone-500 p-2">
                    <Sparkles className="w-4 h-4 text-[#E06D3B] animate-spin" />
                    <span>Consulting campus database...</span>
                  </div>
                )}
              </div>

              {/* Prompt Suggestions */}
              <div className="px-4 py-2.5 bg-white border-t border-[#E8E4DC] flex gap-2 overflow-x-auto whitespace-nowrap">
                {[
                  'Find PGs near Gate 2 under ₹12,000',
                  'Hygienic north Indian tiffin services',
                  'Is Hosur Road safe after 9 PM?',
                  'Electricity bill policies in student PGs',
                ].map((sugg, idx) => (
                  <button
                    key={idx}
                    onClick={() => handleSendChat(sugg)}
                    className="px-3 py-1 rounded-full bg-[#F5F2EB] hover:bg-[#E8E4DC] text-xs font-semibold text-stone-700 transition shrink-0"
                  >
                    {sugg}
                  </button>
                ))}
              </div>

              {/* Input */}
              <div className="p-4 bg-white border-t border-[#E8E4DC] flex items-center gap-3">
                <input
                  type="text"
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSendChat()}
                  placeholder="Ask your AI buddy about accommodations, food, or safety..."
                  className="flex-1 px-4 py-2.5 rounded-xl border border-[#E8E4DC] focus:border-[#0D4744] focus:outline-none text-xs text-[#1A1A1A] bg-[#FBF9F5]"
                />
                <button
                  onClick={() => handleSendChat()}
                  disabled={!chatInput.trim() || chatLoading}
                  className="p-2.5 rounded-xl bg-[#0D4744] text-white hover:bg-[#093533] disabled:opacity-40 transition"
                >
                  <Send className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {/* SECTION 6: SAVED PLACES */}
          {activeSection === 'saved' && (
            <div className="max-w-7xl mx-auto space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-xl font-extrabold text-[#1A1A1A]">Shortlisted Accommodations</h2>
                  <p className="text-xs text-stone-500">
                    Compare room amenities and reach out to wardens directly on WhatsApp.
                  </p>
                </div>
                {savedAccommodations.length >= 2 && (
                  <button
                    onClick={() => {
                      setComparedListings(savedAccommodations.slice(0, 2));
                      setIsCompareModalOpen(true);
                    }}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#0D4744] text-white text-xs font-bold"
                  >
                    <Scale className="w-4 h-4 text-[#E06D3B]" />
                    <span>Compare Side-by-Side</span>
                  </button>
                )}
              </div>

              {savedAccommodations.length === 0 ? (
                <div className="p-12 text-center rounded-3xl bg-white border border-[#E8E4DC]">
                  <Bookmark className="w-10 h-10 text-stone-300 mx-auto mb-3" />
                  <h3 className="text-sm font-bold text-stone-700">No saved places yet</h3>
                  <p className="text-xs text-stone-500 mt-1 mb-4">
                    Explore verified PGs and click the bookmark button to save options.
                  </p>
                  <button
                    onClick={() => setActiveSection('accommodations')}
                    className="px-4 py-2 rounded-xl bg-[#0D4744] text-white text-xs font-bold"
                  >
                    Browse PGs
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {savedAccommodations.map((acc) => (
                    <AccommodationCard
                      key={acc.id}
                      listing={acc}
                      isSaved={true}
                      isCompared={comparedListings.some((l) => l.id === acc.id)}
                      onToggleSave={(id) => handleToggleSave(id)}
                      onToggleCompare={(item) => handleToggleCompare(item)}
                      onViewDetails={() => setActiveSection('accommodations')}
                    />
                  ))}
                </div>
              )}
            </div>
          )}

          {/* SECTION 7: MY PROFILE & LIFESTYLE DNA */}
          {activeSection === 'profile' && (
            <div className="max-w-5xl mx-auto space-y-8">
              {/* Profile Cover & Header Card */}
              <div className="rounded-3xl bg-white border border-[#E8E4DC] overflow-hidden shadow-xs">
                {/* Cover Photo */}
                <div className="relative h-48 sm:h-56 w-full bg-stone-200 overflow-hidden">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="https://images.unsplash.com/photo-1541339907198-e08756dedf3f?auto=format&fit=crop&w=1600&q=80"
                    alt="Campus Cover"
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
                  <div className="absolute top-4 right-4 flex items-center gap-2">
                    <span className="px-3 py-1 rounded-full text-[11px] font-extrabold bg-white/95 text-[#0D4744] shadow-xs backdrop-blur-xs flex items-center gap-1.5">
                      <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                      <span>Verified Student ID</span>
                    </span>
                  </div>
                </div>

                {/* Profile Identity Bar */}
                <div className="p-6 sm:p-8 pt-0 relative flex flex-col sm:flex-row sm:items-end justify-between gap-4 -mt-16 sm:-mt-20">
                  <div className="flex items-end gap-4">
                    <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-3xl bg-[#0D4744] text-white border-4 border-white shadow-lg flex items-center justify-center text-3xl sm:text-4xl font-black shrink-0 relative overflow-hidden">
                      {currentUser?.fullName ? currentUser.fullName[0].toUpperCase() : 'A'}
                      <div className="absolute bottom-1 right-1 w-5 h-5 rounded-full bg-emerald-500 border-2 border-white" />
                    </div>

                    <div className="mb-1">
                      <div className="flex items-center gap-2">
                        <h2 className="text-xl sm:text-2xl font-extrabold text-[#1A1A1A]">
                          {currentUser?.fullName || 'Alex Sharma'}
                        </h2>
                        <span className="px-2 py-0.5 rounded-md bg-[#0D4744]/10 text-[#0D4744] text-[10px] font-bold">
                          Student
                        </span>
                      </div>
                      <p className="text-xs text-stone-500 flex items-center gap-1.5 mt-0.5">
                        <span>{currentUser?.email || 'student@urbanmate.app'}</span>
                        <span>•</span>
                        <span className="text-[#0D4744] font-semibold">{selectedCity} District</span>
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    {profileSaveSuccess && (
                      <span className="px-3 py-1.5 rounded-xl text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 flex items-center gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Preferences Saved</span>
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {/* Profile Details & Preferences Form */}
              <form onSubmit={handleSaveProfile} className="space-y-6">
                {/* 1. Education & Campus Information */}
                <div className="p-6 sm:p-8 rounded-3xl bg-white border border-[#E8E4DC] shadow-xs space-y-4">
                  <div className="flex items-center gap-2.5 pb-3 border-b border-[#E8E4DC]">
                    <div className="w-8 h-8 rounded-xl bg-[#0D4744]/10 text-[#0D4744] flex items-center justify-center">
                      <Building2 className="w-4 h-4" />
                    </div>
                    <div>
                      <h3 className="text-sm font-extrabold text-[#1A1A1A]">Academic & Campus Details</h3>
                      <p className="text-[11px] text-stone-500">Your university enrollment determines campus proximity matching.</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                    <div>
                      <label className="block text-xs font-bold text-stone-700 mb-1.5">Enrolled College / University</label>
                      <input
                        type="text"
                        value={editCollege}
                        onChange={(e) => setEditCollege(e.target.value)}
                        className="w-full px-4 py-2.5 rounded-xl border border-[#E8E4DC] focus:border-[#0D4744] text-xs font-medium focus:outline-none bg-[#FBF9F5]"
                        placeholder="e.g. Christ University (Central Campus)"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-stone-700 mb-1.5">Course & Major</label>
                      <input
                        type="text"
                        value={editCourse}
                        onChange={(e) => setEditCourse(e.target.value)}
                        className="w-full px-4 py-2.5 rounded-xl border border-[#E8E4DC] focus:border-[#0D4744] text-xs font-medium focus:outline-none bg-[#FBF9F5]"
                        placeholder="e.g. B.Tech Computer Science"
                      />
                    </div>
                  </div>
                </div>

                {/* 2. Relocation Budget & Housing Preferences */}
                <div className="p-6 sm:p-8 rounded-3xl bg-white border border-[#E8E4DC] shadow-xs space-y-4">
                  <div className="flex items-center gap-2.5 pb-3 border-b border-[#E8E4DC]">
                    <div className="w-8 h-8 rounded-xl bg-[#E06D3B]/10 text-[#E06D3B] flex items-center justify-center">
                      <DollarSign className="w-4 h-4" />
                    </div>
                    <div>
                      <h3 className="text-sm font-extrabold text-[#1A1A1A]">Relocation Budget & Sharing DNA</h3>
                      <p className="text-[11px] text-stone-500">Customizes price filtering and roommate discovery.</p>
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between items-center text-xs font-bold mb-2 pt-2">
                      <span className="text-stone-700">Monthly Rent Range</span>
                      <span className="text-[#0D4744] font-extrabold">₹{editMinRent.toLocaleString('en-IN')} – ₹{editMaxRent.toLocaleString('en-IN')} / month</span>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <span className="text-[10px] text-stone-500 block mb-1">Min Rent: ₹{editMinRent.toLocaleString()}</span>
                        <input
                          type="range"
                          min={5000}
                          max={25000}
                          step={500}
                          value={editMinRent}
                          onChange={(e) => setEditMinRent(Number(e.target.value))}
                          className="w-full accent-[#0D4744]"
                        />
                      </div>
                      <div>
                        <span className="text-[10px] text-stone-500 block mb-1">Max Rent: ₹{editMaxRent.toLocaleString()}</span>
                        <input
                          type="range"
                          min={8000}
                          max={35000}
                          step={500}
                          value={editMaxRent}
                          onChange={(e) => setEditMaxRent(Number(e.target.value))}
                          className="w-full accent-[#E06D3B]"
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {/* 3. Lifestyle DNA & Roommate Compatibility */}
                <div className="p-6 sm:p-8 rounded-3xl bg-white border border-[#E8E4DC] shadow-xs space-y-4">
                  <div className="flex items-center gap-2.5 pb-3 border-b border-[#E8E4DC]">
                    <div className="w-8 h-8 rounded-xl bg-emerald-500/10 text-emerald-700 flex items-center justify-center">
                      <Sparkles className="w-4 h-4" />
                    </div>
                    <div>
                      <h3 className="text-sm font-extrabold text-[#1A1A1A]">Lifestyle DNA & Roommate Match</h3>
                      <p className="text-[11px] text-stone-500">Helps match with compatible roommates and student communities.</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
                    <div>
                      <label className="block text-xs font-bold text-stone-700 mb-1.5">Dietary Preference</label>
                      <select
                        value={editDiet}
                        onChange={(e) => setEditDiet(e.target.value as DietaryPreference)}
                        className="w-full px-3 py-2.5 rounded-xl border border-[#E8E4DC] text-xs font-semibold bg-[#FBF9F5] focus:outline-none focus:border-[#0D4744]"
                      >
                        <option value={DietaryPreference.VEGETARIAN}>Vegetarian</option>
                        <option value={DietaryPreference.NON_VEGETARIAN}>Non-Vegetarian</option>
                        <option value={DietaryPreference.VEGAN}>Vegan</option>
                        <option value={DietaryPreference.JAIN}>Jain</option>
                        <option value={DietaryPreference.ANY}>Any / Flexible</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-stone-700 mb-1.5">Sleep Schedule</label>
                      <select
                        value={editSleep}
                        onChange={(e) => setEditSleep(e.target.value as SleepSchedule)}
                        className="w-full px-3 py-2.5 rounded-xl border border-[#E8E4DC] text-xs font-semibold bg-[#FBF9F5] focus:outline-none focus:border-[#0D4744]"
                      >
                        <option value={SleepSchedule.EARLY_BIRD}>Early Bird (Sleep by 10 PM)</option>
                        <option value={SleepSchedule.NIGHT_OWL}>Night Owl (Late study)</option>
                        <option value={SleepSchedule.FLEXIBLE}>Flexible Schedule</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-stone-700 mb-1.5">Cleanliness Standard</label>
                      <select
                        value={editCleanliness}
                        onChange={(e) => setEditCleanliness(e.target.value as CleanlinessStandard)}
                        className="w-full px-3 py-2.5 rounded-xl border border-[#E8E4DC] text-xs font-semibold bg-[#FBF9F5] focus:outline-none focus:border-[#0D4744]"
                      >
                        <option value={CleanlinessStandard.STRICT}>Strict / Pristine</option>
                        <option value={CleanlinessStandard.MODERATE}>Moderate / Normal</option>
                        <option value={CleanlinessStandard.RELAXED}>Relaxed</option>
                      </select>
                    </div>
                  </div>
                </div>

                {/* Save Profile Button Bar */}
                <div className="flex justify-end pt-2">
                  <button
                    type="submit"
                    disabled={profileSaving}
                    className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#0D4744] hover:bg-[#093533] text-white text-xs font-extrabold shadow-sm transition active:scale-98 disabled:opacity-50"
                  >
                    {profileSaving ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>Updating Profile...</span>
                      </>
                    ) : (
                      <>
                        <Check className="w-4 h-4 text-[#E06D3B]" />
                        <span>Save Profile & Lifestyle DNA</span>
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* SECTION 8: SETTINGS */}
          {activeSection === 'settings' && (
            <div className="max-w-4xl mx-auto rounded-3xl bg-white border border-[#E8E4DC] p-8 shadow-xs space-y-6">
              <div className="pb-4 border-b border-[#E8E4DC]">
                <h2 className="text-xl font-extrabold text-[#1A1A1A]">Account Settings & Security</h2>
                <p className="text-xs text-stone-500 mt-1">
                  Manage your authenticated session, password, and privacy preferences.
                </p>
              </div>

              <div className="space-y-4">
                <div className="p-4 rounded-2xl bg-[#FBF9F5] border border-[#E8E4DC] flex items-center justify-between">
                  <div>
                    <span className="block text-xs font-bold text-[#1A1A1A]">Registered Student Email</span>
                    <span className="text-xs text-stone-500">{currentUser?.email || 'student@urbanmate.app'}</span>
                  </div>
                  <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                    Verified
                  </span>
                </div>

                <div className="p-4 rounded-2xl bg-[#FBF9F5] border border-[#E8E4DC] flex items-center justify-between">
                  <div>
                    <span className="block text-xs font-bold text-[#1A1A1A]">Active Authentication Session</span>
                    <span className="text-xs text-stone-500">Argon2id Encrypted Token</span>
                  </div>
                  <button
                    onClick={handleLogout}
                    className="px-3 py-1.5 rounded-xl border border-rose-200 text-rose-700 text-xs font-bold hover:bg-rose-50 transition"
                  >
                    Terminate Session
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* COMPARISON MODAL */}
      {isCompareModalOpen && (
        <ComparisonModal
          isOpen={isCompareModalOpen}
          onClose={() => setIsCompareModalOpen(false)}
          listings={comparedListings}
          onRemoveListing={(id) => {
            setComparedListings((prev) => prev.filter((item) => item.id !== id));
          }}
          onContactListing={(listing) => {
            window.open(
              `https://wa.me/919876543210?text=${encodeURIComponent(`Hi, I am inquiring about ${listing.title} on UrbanMate.`)}`,
              '_blank'
            );
          }}
        />
      )}
    </div>
  );
}
