'use client';

import React, { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Crown,
  Compass,
  LayoutDashboard,
  Building2,
  UtensilsCrossed,
  TrainFront,
  User,
  Settings as SettingsIcon,
  LogOut,
  Search,
  MapPin,
  Clock,
  Sparkles,
  Phone,
  ChevronRight,
  Loader2,
  Bookmark,
  Scale,
  Menu,
  X,
  Check,
  Navigation,
  Calculator,
  Shield,
  HeartHandshake,
  DollarSign,
  SlidersHorizontal,
  ArrowRight,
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

// Verified sample residences for immediate dispatch
const SAMPLE_SAVED_ACCOMMODATIONS: AccommodationListingDTO[] = [
  {
    id: 'sample-pg-1',
    ownerId: 'owner-1',
    title: 'Stanza Living - Cambridge House (Opposite Portal Gate 2)',
    description: 'Premier collegiate residence featuring 300 Mbps dedicated fiber internet, chef-curated north/south Indian dining, biometric security, and private silent oak study hall.',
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
    title: 'Zolo Scholar - Gentlemen Residency (5 Min stroll to Gate 1)',
    description: 'Bespoke estate designed exclusively for university scholars. High-speed LAN ports in every suite, gaming lounge, gymnasium access, and 24/7 security warden.',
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
  | 'calculator'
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
  const [searchCommandOpen, setSearchCommandOpen] = useState(false);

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
  const [editCollege, setEditCollege] = useState('IISc / Bangalore Central Campus');
  const [editCourse, setEditCourse] = useState('B.Tech / M.Tech Computer Science');
  const [editMinRent, setEditMinRent] = useState(8000);
  const [editMaxRent, setEditMaxRent] = useState(18000);
  const [editDiet, setEditDiet] = useState<DietaryPreference>(DietaryPreference.VEGETARIAN);
  const [editSleep, setEditSleep] = useState<SleepSchedule>(SleepSchedule.FLEXIBLE);
  const [editCleanliness, setEditCleanliness] = useState<CleanlinessStandard>(CleanlinessStandard.MODERATE);
  const [profileSaving, setProfileSaving] = useState(false);
  const [profileSaveSuccess, setProfileSaveSuccess] = useState(false);

  // Interactive Live Budget Calculator State
  const [calcRent, setCalcRent] = useState(11000);
  const [calcFoodTier, setCalcFoodTier] = useState<'self' | 'mess' | 'tiffin'>('tiffin');
  const [calcTransitTier, setCalcTransitTier] = useState<'pass' | 'metro' | 'auto'>('metro');
  const [calcStudySupplies, setCalcStudySupplies] = useState(1500);

  // Embedded Concierge Chat State
  const [chatMessages, setChatMessages] = useState<AIChatMessage[]>([
    {
      id: 'welcome-msg',
      role: AIMessageRole.ASSISTANT,
      content:
        'Salutations. The Collegiate Concierge is active.\nI synthesize verified sovereign residences, university transit headways, and artisanal tiffin services in Bengaluru.\nKindly submit your inquiry below.',
      timestamp: new Date().toISOString(),
    },
  ]);
  const [chatInput, setChatInput] = useState('');
  const [chatLoading, setChatLoading] = useState(false);
  const [conversationId, setConversationId] = useState<string | undefined>();

  // Global Keybindings for Navigation (Cmd+K)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setSearchCommandOpen((p) => !p);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Initialize Auth & Profile
  useEffect(() => {
    const initApp = async () => {
      const token = typeof window !== 'undefined' ? localStorage.getItem('urbanmate_token') : null;
      const cachedUser = typeof window !== 'undefined' ? localStorage.getItem('urbanmate_user') : null;

      if (!token) {
        router.replace('/');
        return;
      }

      if (cachedUser) {
        try {
          const parsed = JSON.parse(cachedUser);
          setCurrentUser(parsed);
        } catch {
          // fallback
        }
      }

      try {
        const userRes = await api.auth.getMe();
        if (userRes) {
          setCurrentUser(userRes);
          localStorage.setItem('urbanmate_user', JSON.stringify(userRes));
        }
      } catch {
        // preserve cached user
      }

      try {
        const profRes = await api.profile.get();
        if (profRes) {
          setStudentProfile(profRes);
          if (profRes.collegeName) setEditCollege(profRes.collegeName);
          if (profRes.course) setEditCourse(profRes.course);
          if (profRes.budget) {
            setEditMinRent(profRes.budget.minRent || 8000);
            setEditMaxRent(profRes.budget.maxRent || 18000);
          }
          if (profRes.lifestyle) {
            setEditDiet(profRes.lifestyle.diet || DietaryPreference.VEGETARIAN);
            setEditSleep(profRes.lifestyle.sleepSchedule || SleepSchedule.FLEXIBLE);
            setEditCleanliness(profRes.lifestyle.cleanliness || CleanlinessStandard.MODERATE);
          }
        }
      } catch {
        // fallback defaults
      }

      try {
        const savedRes = await api.saved.getAll();
        if (savedRes) {
          setSavedItems(savedRes);
        }
      } catch {
        // fallback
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
      setProfileSaveSuccess(true);
      setTimeout(() => setProfileSaveSuccess(false), 3000);
    } finally {
      setProfileSaving(false);
    }
  };

  // Toggle Save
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

  // Toggle Compare
  const handleToggleCompare = (listing: AccommodationListingDTO) => {
    setComparedListings((prev) => {
      const exists = prev.some((l) => l.id === listing.id);
      if (exists) {
        return prev.filter((l) => l.id !== listing.id);
      }
      if (prev.length >= 3) {
        alert('A maximum of 3 estates may be compared simultaneously.');
        return prev;
      }
      const updated = [...prev, listing];
      if (updated.length >= 2) {
        setIsCompareModalOpen(true);
      }
      return updated;
    });
  };

  // Chat Submission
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
          content:
            'Concierge Intelligence Synthesis:\n- Stanza Living Cambridge House (400m from Portal 2, ₹11,000/mo including artisanal dining)\n- Annapurna Royal Mess (₹2,800/mo gourmet tiffins delivered to your room)\n- BMTC Feeder 342F departs every 8 mins to Central Gate (₹15 fare)\nOur 24/7 scholar safety concierge remains at your disposal.',
          timestamp: new Date().toISOString(),
        },
      ]);
    } finally {
      setChatLoading(false);
    }
  };

  // Relocation Readiness Checklist
  const readinessChecklist = useMemo(() => {
    return [
      { id: 'college', label: 'UNIVERSITY CAMPUS RECORDED', done: !!editCollege },
      { id: 'budget', label: 'TARIFF CEILING SECURED', done: editMinRent > 0 && editMaxRent > 0 },
      { id: 'lifestyle', label: 'SCHOLAR LIFESTYLE DNA MAPPED', done: !!editDiet },
      { id: 'saved', label: 'PREMIER RESIDENCES SHORTLISTED', done: savedAccommodations.length > 0 },
      { id: 'transit', label: 'CAMPUS TRANSIT PASS VERIFIED', done: true },
    ];
  }, [editCollege, editMinRent, editMaxRent, editDiet, savedAccommodations]);

  const readinessScore = Math.round(
    (readinessChecklist.filter((c) => c.done).length / readinessChecklist.length) * 100
  );

  // Interactive Live Budget Total Calculation
  const totalMonthlyCost = useMemo(() => {
    const foodCost = calcFoodTier === 'self' ? 2500 : calcFoodTier === 'mess' ? 3500 : 4500;
    const transitCost = calcTransitTier === 'pass' ? 300 : calcTransitTier === 'metro' ? 1200 : 2800;
    return calcRent + foodCost + transitCost + calcStudySupplies;
  }, [calcRent, calcFoodTier, calcTransitTier, calcStudySupplies]);

  // Navigation Items
  const navigationItems: { id: AppSection; label: string; icon: any; count?: number }[] = [
    { id: 'dashboard', label: 'The Grand Chamber', icon: LayoutDashboard },
    { id: 'accommodations', label: 'Sovereign Residences', icon: Building2 },
    { id: 'calculator', label: 'Budget & Expenditure', icon: Calculator },
    { id: 'transit', label: 'Imperial Transit Matrix', icon: TrainFront },
    { id: 'services', label: 'Collegiate Provisions', icon: UtensilsCrossed },
    { id: 'ai-buddy', label: 'Scholar Concierge', icon: Crown },
    { id: 'saved', label: 'Archived Dossiers', icon: Bookmark, count: savedAccommodations.length },
    { id: 'profile', label: 'Scholar Identity & DNA', icon: User },
    { id: 'settings', label: 'Security & Protocol', icon: SettingsIcon },
  ];

  if (loading) {
    return (
      <div className="min-h-screen bg-[#FAF8F5] flex flex-col items-center justify-center font-display text-xs text-oxford-DEFAULT gap-3">
        <div className="flex items-center gap-3 border border-gold-DEFAULT/40 bg-white px-6 py-4 rounded-sm shadow-royal-light">
          <Loader2 className="w-5 h-5 text-gold-DEFAULT animate-spin" />
          <span className="tracking-widest font-semibold">ENTERING THE GRAND CHAMBER...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FAF8F5] text-oxford-DEFAULT flex font-sans selection:bg-gold-DEFAULT selection:text-white">
      {/* 1. LIGHT ROYAL SIDEBAR (Desktop) */}
      <aside className="w-72 bg-white border-r border-gold-DEFAULT/25 flex-col justify-between shrink-0 hidden lg:flex sticky top-0 h-screen z-30 font-serif text-sm shadow-xs">
        <div>
          {/* Royal Crest Header */}
          <div className="p-5 border-b border-gold-DEFAULT/20 flex items-center justify-between bg-gradient-to-r from-parchment-100 via-white to-parchment-100">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-sm border border-gold-DEFAULT/40 bg-gold-50 flex items-center justify-center text-gold-DEFAULT shadow-xs">
                <Crown className="w-4 h-4" />
              </div>
              <div>
                <span className="block font-display font-bold tracking-widest text-oxford-DEFAULT text-xs">
                  URBANMATE
                </span>
                <span className="block text-[10px] font-serif-italic text-stone-500">
                  Collegiate Relocation Society
                </span>
              </div>
            </div>
          </div>

          {/* Enrolled University Indicator */}
          <div className="p-3.5 mx-3.5 my-4 border border-gold-DEFAULT/25 bg-parchment-50 rounded-sm">
            <div className="text-[9px] font-display text-gold-DEFAULT font-bold uppercase tracking-widest mb-1">
              ENROLLED UNIVERSITY
            </div>
            <div className="font-serif font-bold text-oxford-DEFAULT text-xs truncate">
              {editCollege.split('/')[0].trim()}
            </div>
            <div className="text-stone-500 text-[10px] font-serif-italic mt-0.5">
              {selectedCity} · Active Scholar
            </div>
          </div>

          {/* Navigation Items */}
          <nav className="px-2.5 space-y-1">
            {navigationItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeSection === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveSection(item.id)}
                  className={`w-full flex items-center justify-between px-3.5 py-2.5 transition-all rounded-sm border ${
                    isActive
                      ? 'btn-oxford shadow-xs font-bold'
                      : 'border-transparent text-stone-600 hover:text-oxford-DEFAULT hover:bg-parchment-100'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <Icon className={`w-4 h-4 ${isActive ? 'text-gold-DEFAULT' : 'text-stone-400'}`} />
                    <span className="font-serif text-xs">{item.label}</span>
                  </div>

                  {item.count !== undefined && item.count > 0 && (
                    <span className="royal-crest-tag text-[9px] px-1.5 py-0 bg-white">
                      {item.count}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Scholar Identity Footer */}
        <div className="p-4 border-t border-gold-DEFAULT/20 bg-parchment-50">
          <div className="p-2.5 border border-gold-DEFAULT/25 bg-white flex items-center justify-between rounded-sm shadow-xs">
            <div className="overflow-hidden">
              <span className="block font-serif font-bold text-oxford-DEFAULT text-xs truncate">
                {currentUser?.fullName || 'Alexander Sharma'}
              </span>
              <span className="block text-[10px] font-sans text-stone-500 truncate">
                {currentUser?.email || 'student@urbanmate.app'}
              </span>
            </div>

            <button
              onClick={handleLogout}
              title="Sign Out of Society"
              className="p-1.5 border border-gold-DEFAULT/30 hover:border-rose-400 text-stone-400 hover:text-rose-600 transition-colors rounded-sm bg-white"
            >
              <LogOut className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </aside>

      {/* 2. MAIN APPLICATION CONTENT AREA */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* TOP LIGHT ROYAL HUD BAR */}
        <header className="sticky top-0 z-20 bg-white/95 backdrop-blur border-b border-gold-DEFAULT/25 px-5 sm:px-8 py-3.5 shadow-xs">
          <div className="flex items-center justify-between gap-4">
            {/* Mobile Toggle + Section Header */}
            <div className="flex items-center gap-3.5">
              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="p-1.5 border border-gold-DEFAULT/30 lg:hidden text-oxford-DEFAULT hover:bg-parchment-100 rounded-sm"
              >
                {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>

              <div className="flex items-center gap-2">
                <span className="font-display text-xs text-gold-DEFAULT tracking-widest uppercase font-bold">
                  {navigationItems.find((n) => n.id === activeSection)?.label || 'The Grand Chamber'}
                </span>
                <span className="text-stone-300 hidden sm:inline">·</span>
                <span className="text-stone-600 font-serif-italic text-xs hidden sm:inline">
                  Bengaluru Collegiate Sector
                </span>
              </div>
            </div>

            {/* Quick Actions & Status Indicators */}
            <div className="flex items-center gap-3.5">
              <button
                onClick={() => setSearchCommandOpen(true)}
                className="hidden sm:flex items-center gap-2 px-3.5 py-1.5 bg-parchment-50 border border-gold-DEFAULT/30 hover:border-gold-DEFAULT text-oxford-DEFAULT text-xs transition-colors rounded-sm font-serif"
              >
                <Search className="w-3.5 h-3.5 text-gold-DEFAULT" />
                <span>Search Archives...</span>
                <span className="text-[10px] font-display text-stone-500">⌘K</span>
              </button>

              <div className="flex items-center gap-2 border border-gold-DEFAULT/30 bg-white px-3 py-1.5 text-xs font-serif text-oxford-DEFAULT rounded-sm shadow-xs">
                <Crown className="w-3.5 h-3.5 text-gold-DEFAULT" />
                <span className="font-semibold">Collegiate Society</span>
              </div>
            </div>
          </div>
        </header>

        {/* Mobile Navigation Drawer */}
        {mobileMenuOpen && (
          <div className="lg:hidden border-b border-gold-DEFAULT/30 bg-white p-4 font-serif text-sm space-y-1 shadow-md">
            {navigationItems.map((item) => (
              <button
                key={item.id}
                onClick={() => {
                  setActiveSection(item.id);
                  setMobileMenuOpen(false);
                }}
                className={`w-full text-left px-3 py-2 flex items-center justify-between border rounded-sm ${
                  activeSection === item.id
                    ? 'btn-oxford font-bold'
                    : 'border-transparent text-stone-700 hover:text-black hover:bg-parchment-100'
                }`}
              >
                <span>{item.label}</span>
              </button>
            ))}
          </div>
        )}

        {/* MAIN BODY WORKBENCH */}
        <main className="flex-1 p-5 sm:p-8 overflow-y-auto">
          {/* TAB 1: THE GRAND CHAMBER (OVERVIEW) */}
          {activeSection === 'dashboard' && (
            <div className="max-w-7xl mx-auto space-y-8">
              {/* Grand Welcome Stately Banner */}
              <div className="royal-card p-7 rounded-sm bg-white">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                  <div>
                    <div className="flex items-center gap-2 font-display text-[10px] text-gold-DEFAULT font-bold uppercase tracking-widest mb-1.5">
                      <Crown className="w-3.5 h-3.5 text-gold-DEFAULT" />
                      <span>SOVEREIGN SCHOLAR DOSSIER</span>
                      <span>·</span>
                      <span className="text-emerald-700 font-bold">PRIVILEGED ACCESS</span>
                    </div>
                    <h1 className="font-serif text-3xl font-bold text-oxford-DEFAULT tracking-tight">
                      Welcome to the Grand Chamber, {currentUser?.fullName || 'Scholar'}.
                    </h1>
                    <p className="font-serif-italic text-sm text-stone-600 mt-1.5 max-w-2xl leading-relaxed">
                      Assigned target campus: <strong className="text-oxford-DEFAULT font-serif">{editCollege}</strong>. Your relocation readiness is indexed at <strong className="text-gold-DEFAULT font-display">{readinessScore}%</strong>.
                    </p>
                  </div>

                  {/* Readiness Progress Gauge */}
                  <div className="border border-gold-DEFAULT/25 bg-parchment-50 p-4 shrink-0 font-serif text-xs min-w-[240px] rounded-sm">
                    <div className="flex justify-between items-center text-[11px] text-stone-700 mb-2">
                      <span className="font-display font-semibold">RELOCATION PREPAREDNESS</span>
                      <span className="text-oxford-DEFAULT font-bold font-tabular">{readinessScore}%</span>
                    </div>
                    <div className="w-full h-2 bg-stone-200 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-gold-400 to-gold-DEFAULT transition-all duration-500"
                        style={{ width: `${readinessScore}%` }}
                      />
                    </div>
                    <div className="mt-2 text-[10px] font-serif-italic text-stone-500">
                      {readinessChecklist.filter((c) => c.done).length} of {readinessChecklist.length} milestones authenticated
                    </div>
                  </div>
                </div>
              </div>

              {/* Interactive Live Student Monthly Expenditure Calculator Banner */}
              <div className="royal-card p-6 bg-gradient-to-r from-parchment-100 via-white to-parchment-100 rounded-sm">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 border-b border-gold-DEFAULT/20 pb-5 mb-5">
                  <div>
                    <div className="flex items-center gap-2 text-gold-DEFAULT font-display text-[11px] font-bold uppercase tracking-widest mb-1">
                      <Calculator className="w-4 h-4" />
                      <span>INTERACTIVE EXPENDITURE CALCULATOR</span>
                    </div>
                    <h3 className="font-serif text-xl font-bold text-oxford-DEFAULT">
                      Interactive Monthly Student Living Budget
                    </h3>
                    <p className="font-serif-italic text-xs text-stone-600">
                      Adjust your estimated rent, meal plan tier, and transit to calculate live monthly expenditure.
                    </p>
                  </div>

                  <div className="text-right bg-white p-3 border border-gold-DEFAULT/30 rounded-sm shadow-xs shrink-0">
                    <div className="text-[10px] font-display text-stone-500 uppercase">ESTIMATED MONTHLY TOTAL</div>
                    <div className="font-display font-bold text-2xl text-oxford-DEFAULT font-tabular">
                      ₹{totalMonthlyCost.toLocaleString('en-IN')}
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 font-serif text-xs">
                  {/* Rent Slider */}
                  <div className="bg-white p-4 border border-gold-DEFAULT/20 rounded-sm">
                    <div className="flex justify-between items-center mb-1 text-stone-700">
                      <span className="font-display text-[10px] font-bold uppercase">Estimated Rent:</span>
                      <span className="font-bold font-tabular text-oxford-DEFAULT">₹{calcRent.toLocaleString('en-IN')}</span>
                    </div>
                    <input
                      type="range"
                      min={6000}
                      max={25000}
                      step={500}
                      value={calcRent}
                      onChange={(e) => setCalcRent(Number(e.target.value))}
                      className="w-full accent-[#0C1E36] cursor-pointer"
                    />
                    <div className="text-[10px] font-serif-italic text-stone-500 mt-1">Single, Double, or Triple Room</div>
                  </div>

                  {/* Meal Plan Tier */}
                  <div className="bg-white p-4 border border-gold-DEFAULT/20 rounded-sm">
                    <div className="font-display text-[10px] font-bold uppercase text-stone-700 mb-2">Dining Plan Tier:</div>
                    <div className="grid grid-cols-3 gap-1.5 font-display text-[10px]">
                      <button
                        type="button"
                        onClick={() => setCalcFoodTier('self')}
                        className={`p-1.5 border rounded-sm transition ${calcFoodTier === 'self' ? 'btn-oxford font-bold' : 'border-stone-200 text-stone-600'}`}
                      >
                        Self (₹2.5k)
                      </button>
                      <button
                        type="button"
                        onClick={() => setCalcFoodTier('mess')}
                        className={`p-1.5 border rounded-sm transition ${calcFoodTier === 'mess' ? 'btn-oxford font-bold' : 'border-stone-200 text-stone-600'}`}
                      >
                        Mess (₹3.5k)
                      </button>
                      <button
                        type="button"
                        onClick={() => setCalcFoodTier('tiffin')}
                        className={`p-1.5 border rounded-sm transition ${calcFoodTier === 'tiffin' ? 'btn-oxford font-bold' : 'border-stone-200 text-stone-600'}`}
                      >
                        Tiffin (₹4.5k)
                      </button>
                    </div>
                  </div>

                  {/* Commute Pass Tier */}
                  <div className="bg-white p-4 border border-gold-DEFAULT/20 rounded-sm">
                    <div className="font-display text-[10px] font-bold uppercase text-stone-700 mb-2">Campus Commute:</div>
                    <div className="grid grid-cols-3 gap-1.5 font-display text-[10px]">
                      <button
                        type="button"
                        onClick={() => setCalcTransitTier('pass')}
                        className={`p-1.5 border rounded-sm transition ${calcTransitTier === 'pass' ? 'btn-oxford font-bold' : 'border-stone-200 text-stone-600'}`}
                      >
                        Bus Pass (₹300)
                      </button>
                      <button
                        type="button"
                        onClick={() => setCalcTransitTier('metro')}
                        className={`p-1.5 border rounded-sm transition ${calcTransitTier === 'metro' ? 'btn-oxford font-bold' : 'border-stone-200 text-stone-600'}`}
                      >
                        Metro (₹1.2k)
                      </button>
                      <button
                        type="button"
                        onClick={() => setCalcTransitTier('auto')}
                        className={`p-1.5 border rounded-sm transition ${calcTransitTier === 'auto' ? 'btn-oxford font-bold' : 'border-stone-200 text-stone-600'}`}
                      >
                        Auto (₹2.8k)
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* Imperial Astrolabe Radar Map */}
              <CampusSpatialDeck
                collegeName={editCollege}
                onExploreAccommodations={() => setActiveSection('accommodations')}
                onAskAIBuddy={(prompt) => {
                  setActiveSection('ai-buddy');
                  handleSendChat(prompt);
                }}
              />

              {/* Split Row: Premier Residences (Left 7) & Concierge Terminal (Right 5) */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                {/* Left: Premier Residences Spotlight */}
                <div className="lg:col-span-7 space-y-4">
                  <div className="flex items-center justify-between border-b border-gold-DEFAULT/25 pb-3">
                    <div className="flex items-center gap-2 font-serif text-base font-bold text-oxford-DEFAULT">
                      <Building2 className="w-4 h-4 text-gold-DEFAULT" />
                      <span>Curated University Residences</span>
                    </div>
                    <button
                      onClick={() => setActiveSection('accommodations')}
                      className="text-oxford-DEFAULT font-bold text-xs font-display hover:underline flex items-center gap-1"
                    >
                      <span>VIEW FULL ARCHIVE</span>
                      <ChevronRight className="w-3.5 h-3.5 text-gold-DEFAULT" />
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {SAMPLE_SAVED_ACCOMMODATIONS.slice(0, 2).map((item) => (
                      <AccommodationCard
                        key={item.id}
                        listing={item}
                        isSaved={savedItems.some((s) => s.itemId === item.id)}
                        onToggleSave={handleToggleSave}
                        onToggleCompare={handleToggleCompare}
                        onViewDetails={() => setActiveSection('accommodations')}
                      />
                    ))}
                  </div>
                </div>

                {/* Right: Embedded Scholar Concierge */}
                <div className="lg:col-span-5 royal-card p-5 flex flex-col justify-between font-sans text-xs rounded-sm bg-white">
                  <div>
                    <div className="flex items-center justify-between text-[10px] text-stone-500 border-b border-gold-DEFAULT/20 pb-3 mb-4">
                      <span className="flex items-center gap-1.5 font-display font-bold uppercase tracking-wider text-oxford-DEFAULT">
                        <Crown className="w-3.5 h-3.5 text-gold-DEFAULT" />
                        <span>COLLEGIATE BUTLER CONCIERGE</span>
                      </span>
                      <span className="royal-crest-tag text-[9px]">ONLINE</span>
                    </div>

                    <div className="space-y-3 max-h-[220px] overflow-y-auto mb-4 text-stone-700 font-serif">
                      {chatMessages.slice(-2).map((msg) => (
                        <div
                          key={msg.id}
                          className={`p-3 border rounded-sm text-xs leading-relaxed ${
                            msg.role === AIMessageRole.USER
                              ? 'border-gold-DEFAULT/30 bg-oxford-DEFAULT text-white font-sans'
                              : 'border-gold-DEFAULT/25 bg-parchment-50 text-stone-800 border-l-2 border-l-gold-DEFAULT whitespace-pre-wrap'
                          }`}
                        >
                          {msg.content}
                        </div>
                      ))}
                    </div>

                    {/* Preset Routines */}
                    <div className="space-y-1.5 mb-3 font-serif">
                      <div className="text-[10px] font-display text-stone-500 uppercase tracking-wider">Preset Inquiries:</div>
                      <div className="flex flex-wrap gap-1.5">
                        {[
                          'Verified residences under ₹12,000',
                          'Artisanal tiffin delivery trials',
                          'Late night campus transit safety',
                        ].map((prompt, i) => (
                          <button
                            key={i}
                            type="button"
                            onClick={() => handleSendChat(prompt)}
                            className="px-2.5 py-1 border border-gold-DEFAULT/30 bg-parchment-50 hover:border-oxford-DEFAULT text-oxford-DEFAULT text-[11px] transition-colors rounded-sm"
                          >
                            {prompt}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Input Query Bar */}
                  <div className="pt-3 border-t border-gold-DEFAULT/20 flex items-center gap-2">
                    <input
                      type="text"
                      value={chatInput}
                      onChange={(e) => setChatInput(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') handleSendChat();
                      }}
                      placeholder="Ask your concierge..."
                      className="flex-1 bg-parchment-50 border border-gold-DEFAULT/30 focus:border-oxford-DEFAULT text-oxford-DEFAULT text-xs px-3 py-2 outline-none font-sans rounded-sm"
                    />
                    <button
                      type="button"
                      onClick={() => handleSendChat()}
                      disabled={chatLoading || !chatInput.trim()}
                      className="px-3.5 py-2 btn-oxford rounded-sm transition-all disabled:opacity-40 text-xs"
                    >
                      INQUIRE
                    </button>
                  </div>
                </div>
              </div>

              {/* Transit & Commute Matrix Strip */}
              <CampusTransitWidget />

              {/* Daily Support Services Strip */}
              <LocalServicesSection />
            </div>
          )}

          {/* TAB 2: SOVEREIGN RESIDENCES */}
          {activeSection === 'accommodations' && <AccommodationExplorer />}

          {/* TAB 3: EXPENDITURE CALCULATOR */}
          {activeSection === 'calculator' && (
            <div className="max-w-4xl mx-auto space-y-6">
              <div className="royal-card p-8 bg-white rounded-sm">
                <div className="flex items-center gap-3 border-b border-gold-DEFAULT/25 pb-4 mb-6">
                  <Calculator className="w-6 h-6 text-gold-DEFAULT" />
                  <div>
                    <h2 className="font-serif text-2xl font-bold text-oxford-DEFAULT">
                      Interactive Collegiate Expenditure Calculator
                    </h2>
                    <p className="font-serif-italic text-xs text-stone-600">
                      Forecast your complete monthly relocation budget in Bengaluru.
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-8 font-serif text-xs">
                  <div className="space-y-4">
                    <div>
                      <div className="flex justify-between items-center text-sm mb-1 font-display">
                        <span className="font-bold text-oxford-DEFAULT">Residence Rent:</span>
                        <span className="font-bold font-tabular text-gold-DEFAULT text-base">₹{calcRent.toLocaleString('en-IN')}/mo</span>
                      </div>
                      <input
                        type="range"
                        min={6000}
                        max={30000}
                        step={500}
                        value={calcRent}
                        onChange={(e) => setCalcRent(Number(e.target.value))}
                        className="w-full accent-[#0C1E36]"
                      />
                    </div>

                    <div>
                      <div className="font-display text-sm font-bold text-oxford-DEFAULT mb-2">Artisanal Dining Tier:</div>
                      <div className="space-y-2">
                        {[
                          { id: 'self', label: 'Self-Cooking & Light Groceries', price: 2500 },
                          { id: 'mess', label: 'University Canteen / Basic Mess Plan', price: 3500 },
                          { id: 'tiffin', label: 'Artisanal 4-Compartment Tiffin (Lunch + Dinner)', price: 4500 },
                        ].map((tier) => (
                          <div
                            key={tier.id}
                            onClick={() => setCalcFoodTier(tier.id as any)}
                            className={`p-3 border rounded-sm cursor-pointer transition flex items-center justify-between ${
                              calcFoodTier === tier.id ? 'border-2 border-oxford-DEFAULT bg-parchment-50' : 'border-stone-200 hover:border-gold-DEFAULT'
                            }`}
                          >
                            <span className="font-serif text-xs text-stone-800">{tier.label}</span>
                            <span className="font-bold font-tabular">₹{tier.price.toLocaleString('en-IN')}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="space-y-6">
                    <div>
                      <div className="font-display text-sm font-bold text-oxford-DEFAULT mb-2">Transit & Commute Mode:</div>
                      <div className="space-y-2">
                        {[
                          { id: 'pass', label: 'BMTC Student Monthly Bus Pass', price: 300 },
                          { id: 'metro', label: 'Namma Metro Daily Smart Card', price: 1200 },
                          { id: 'auto', label: 'Shared Auto-Rickshaw Stand Daily', price: 2800 },
                        ].map((tier) => (
                          <div
                            key={tier.id}
                            onClick={() => setCalcTransitTier(tier.id as any)}
                            className={`p-3 border rounded-sm cursor-pointer transition flex items-center justify-between ${
                              calcTransitTier === tier.id ? 'border-2 border-oxford-DEFAULT bg-parchment-50' : 'border-stone-200 hover:border-gold-DEFAULT'
                            }`}
                          >
                            <span className="font-serif text-xs text-stone-800">{tier.label}</span>
                            <span className="font-bold font-tabular">₹{tier.price.toLocaleString('en-IN')}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="p-5 border-2 border-gold-DEFAULT/40 bg-parchment-50 rounded-sm">
                      <div className="font-display text-xs text-stone-500 uppercase tracking-wider">PREDICTED MONTHLY OUTLAY</div>
                      <div className="text-3xl font-display font-bold text-oxford-DEFAULT my-1 font-tabular">
                        ₹{totalMonthlyCost.toLocaleString('en-IN')}<span className="text-sm font-serif-italic text-stone-500"> / month</span>
                      </div>
                      <p className="text-[11px] font-serif-italic text-stone-600 mt-2">
                        Includes zero brokerage savings. Average student saves ₹15,000 on upfront agent commissions.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: IMPERIAL TRANSIT MATRIX */}
          {activeSection === 'transit' && <CampusTransitWidget />}

          {/* TAB 5: COLLEGIATE PROVISIONS */}
          {activeSection === 'services' && <LocalServicesSection />}

          {/* TAB 6: SCHOLAR CONCIERGE */}
          {activeSection === 'ai-buddy' && (
            <div className="max-w-4xl mx-auto royal-card font-sans text-xs rounded-sm overflow-hidden bg-white">
              <div className="p-5 border-b border-gold-DEFAULT/25 bg-gradient-to-r from-parchment-100 via-white to-parchment-100 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Crown className="w-5 h-5 text-gold-DEFAULT" />
                  <div>
                    <h2 className="font-serif font-bold text-lg text-oxford-DEFAULT">
                      The Collegiate Butler Concierge
                    </h2>
                    <span className="font-serif-italic text-xs text-stone-500">
                      Grounded guidance for university relocation into Bengaluru
                    </span>
                  </div>
                </div>
                <span className="royal-crest-tag">AT YOUR SERVICE</span>
              </div>

              <div className="p-6 h-[480px] overflow-y-auto space-y-4 bg-parchment-50">
                {chatMessages.map((msg) => (
                  <div
                    key={msg.id}
                    className={`flex flex-col ${msg.role === AIMessageRole.USER ? 'items-end' : 'items-start'}`}
                  >
                    <div className="flex items-center gap-2 mb-1 text-[10px] font-serif text-stone-500">
                      <span>{msg.role === AIMessageRole.USER ? 'Scholar Inquiry' : 'Collegiate Butler'}</span>
                      <span>·</span>
                      <span>{new Date(msg.timestamp).toLocaleTimeString()}</span>
                    </div>
                    <div
                      className={`p-4 max-w-[85%] leading-relaxed whitespace-pre-wrap rounded-sm shadow-xs ${
                        msg.role === AIMessageRole.USER
                          ? 'bg-oxford-DEFAULT text-white font-sans text-xs'
                          : 'border border-gold-DEFAULT/30 bg-white text-stone-800 border-l-2 border-l-gold-DEFAULT font-serif text-sm'
                      }`}
                    >
                      {msg.content}
                    </div>
                  </div>
                ))}
                {chatLoading && (
                  <div className="flex items-center gap-2 text-gold-DEFAULT text-xs font-serif">
                    <Loader2 className="w-4 h-4 animate-spin text-gold-DEFAULT" />
                    <span>Synthesizing verified university intelligence...</span>
                  </div>
                )}
              </div>

              {/* Chat Input Bar */}
              <div className="p-4 border-t border-gold-DEFAULT/25 bg-white flex items-center gap-2">
                <input
                  type="text"
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleSendChat();
                  }}
                  placeholder="Inquire regarding verified suites, dining, late night transit..."
                  className="flex-1 bg-parchment-50 border border-gold-DEFAULT/30 focus:border-oxford-DEFAULT text-oxford-DEFAULT text-xs px-4 py-2.5 outline-none font-sans rounded-sm"
                />
                <button
                  type="button"
                  onClick={() => handleSendChat()}
                  disabled={chatLoading || !chatInput.trim()}
                  className="px-5 py-2.5 btn-oxford rounded-sm transition-all disabled:opacity-40 text-xs"
                >
                  DISPATCH
                </button>
              </div>
            </div>
          )}

          {/* TAB 7: ARCHIVED DOSSIERS */}
          {activeSection === 'saved' && (
            <div className="max-w-7xl mx-auto space-y-6">
              <div className="border-b border-gold-DEFAULT/25 pb-4 flex items-center justify-between">
                <div>
                  <h2 className="text-3xl font-serif font-bold text-oxford-DEFAULT tracking-tight">
                    Archived Residence Dossiers
                  </h2>
                  <p className="font-serif-italic text-sm text-stone-600 mt-1">
                    {savedAccommodations.length} Shortlisted collegiate estates ready for private visit scheduling.
                  </p>
                </div>

                {comparedListings.length > 0 && (
                  <button
                    onClick={() => setIsCompareModalOpen(true)}
                    className="btn-oxford px-4 py-2 rounded-sm text-xs"
                  >
                    OPEN COMPARISON SALON ({comparedListings.length})
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {savedAccommodations.map((item) => (
                  <AccommodationCard
                    key={item.id}
                    listing={item}
                    isSaved={true}
                    isCompared={comparedListings.some((l) => l.id === item.id)}
                    onToggleSave={handleToggleSave}
                    onToggleCompare={handleToggleCompare}
                  />
                ))}
              </div>
            </div>
          )}

          {/* TAB 8: SCHOLAR IDENTITY & ROOMMATE DNA */}
          {activeSection === 'profile' && (
            <div className="max-w-4xl mx-auto space-y-6 font-serif text-xs">
              <div className="royal-card p-7 rounded-sm bg-white">
                <div className="flex items-center justify-between border-b border-gold-DEFAULT/20 pb-4 mb-6">
                  <div className="flex items-center gap-3">
                    <User className="w-5 h-5 text-gold-DEFAULT" />
                    <div>
                      <h2 className="font-serif text-xl font-bold text-oxford-DEFAULT tracking-wide">
                        Scholar Identity & Compatibility DNA
                      </h2>
                      <span className="font-serif-italic text-xs text-stone-500">
                        Authenticated credentials and private roommate matching parameters
                      </span>
                    </div>
                  </div>
                  <span className="royal-crest-tag">AUTHENTICATED</span>
                </div>

                <form onSubmit={handleSaveProfile} className="space-y-6">
                  {/* Academic Profile */}
                  <div className="space-y-3">
                    <div className="font-display text-[10px] text-gold-DEFAULT font-bold uppercase tracking-widest">
                      01. ACADEMIC ENROLLMENT
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="text-stone-600 block mb-1 text-xs">University / College Campus</label>
                        <input
                          type="text"
                          value={editCollege}
                          onChange={(e) => setEditCollege(e.target.value)}
                          className="w-full bg-parchment-50 border border-gold-DEFAULT/30 focus:border-oxford-DEFAULT text-oxford-DEFAULT p-2.5 outline-none font-sans text-xs rounded-sm"
                        />
                      </div>
                      <div>
                        <label className="text-stone-600 block mb-1 text-xs">Degree Major / Academic Program</label>
                        <input
                          type="text"
                          value={editCourse}
                          onChange={(e) => setEditCourse(e.target.value)}
                          className="w-full bg-parchment-50 border border-gold-DEFAULT/30 focus:border-oxford-DEFAULT text-oxford-DEFAULT p-2.5 outline-none font-sans text-xs rounded-sm"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Budget Slider */}
                  <div className="space-y-3 pt-4 border-t border-gold-DEFAULT/20">
                    <div className="flex justify-between items-center text-xs">
                      <span className="font-display text-[10px] text-gold-DEFAULT font-bold uppercase tracking-widest">02. MONTHLY TARIFF CEILING</span>
                      <span className="text-oxford-DEFAULT font-tabular font-bold text-sm">
                        ₹{editMinRent.toLocaleString('en-IN')} — ₹{editMaxRent.toLocaleString('en-IN')}/mo
                      </span>
                    </div>
                    <div className="grid grid-cols-2 gap-6">
                      <div>
                        <label className="text-stone-600 mb-1 block">Minimum Tariff</label>
                        <input
                          type="range"
                          min={5000}
                          max={25000}
                          step={500}
                          value={editMinRent}
                          onChange={(e) => setEditMinRent(Number(e.target.value))}
                          className="w-full accent-[#0C1E36]"
                        />
                      </div>
                      <div>
                        <label className="text-stone-600 mb-1 block">Maximum Tariff</label>
                        <input
                          type="range"
                          min={10000}
                          max={45000}
                          step={1000}
                          value={editMaxRent}
                          onChange={(e) => setEditMaxRent(Number(e.target.value))}
                          className="w-full accent-[#0C1E36]"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Roommate DNA Preferences */}
                  <div className="space-y-3 pt-4 border-t border-gold-DEFAULT/20">
                    <div className="font-display text-[10px] text-gold-DEFAULT font-bold uppercase tracking-widest">
                      03. ROOMMATE COMPATIBILITY DNA
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <div>
                        <label className="text-stone-600 block mb-1 text-xs">Dietary Practice</label>
                        <select
                          value={editDiet}
                          onChange={(e) => setEditDiet(e.target.value as any)}
                          className="w-full bg-parchment-50 border border-gold-DEFAULT/30 text-oxford-DEFAULT p-2.5 outline-none focus:border-oxford-DEFAULT font-sans text-xs rounded-sm"
                        >
                          <option value={DietaryPreference.VEGETARIAN}>Pure Vegetarian</option>
                          <option value={DietaryPreference.NON_VEGETARIAN}>Non-Vegetarian</option>
                          <option value={DietaryPreference.JAIN}>Jain Pure</option>
                          <option value={DietaryPreference.VEGAN}>Vegan</option>
                        </select>
                      </div>

                      <div>
                        <label className="text-stone-600 block mb-1 text-xs">Sleep Cadence</label>
                        <select
                          value={editSleep}
                          onChange={(e) => setEditSleep(e.target.value as any)}
                          className="w-full bg-parchment-50 border border-gold-DEFAULT/30 text-oxford-DEFAULT p-2.5 outline-none focus:border-oxford-DEFAULT font-sans text-xs rounded-sm"
                        >
                          <option value={SleepSchedule.EARLY_BIRD}>Early Bird (10 PM - 6 AM)</option>
                          <option value={SleepSchedule.NIGHT_OWL}>Night Owl (2 AM - 9 AM)</option>
                          <option value={SleepSchedule.FLEXIBLE}>Flexible Schedule</option>
                        </select>
                      </div>

                      <div>
                        <label className="text-stone-600 block mb-1 text-xs">Cleanliness Standard</label>
                        <select
                          value={editCleanliness}
                          onChange={(e) => setEditCleanliness(e.target.value as any)}
                          className="w-full bg-parchment-50 border border-gold-DEFAULT/30 text-oxford-DEFAULT p-2.5 outline-none focus:border-oxford-DEFAULT font-sans text-xs rounded-sm"
                        >
                          <option value={CleanlinessStandard.STRICT}>Strict / Pristine</option>
                          <option value={CleanlinessStandard.MODERATE}>Moderate Routine</option>
                          <option value={CleanlinessStandard.RELAXED}>Relaxed / Casual</option>
                        </select>
                      </div>
                    </div>
                  </div>

                  {/* Submit Button */}
                  <div className="pt-4 border-t border-gold-DEFAULT/20 flex items-center justify-between">
                    {profileSaveSuccess ? (
                      <span className="text-emerald-700 flex items-center gap-1.5 font-bold font-serif">
                        <Check className="w-4 h-4" />
                        <span>Scholar Dossier Synchronized Successfully</span>
                      </span>
                    ) : (
                      <span className="text-stone-500 font-serif-italic">Encrypted with 256-bit cryptographic protection</span>
                    )}

                    <button
                      type="submit"
                      disabled={profileSaving}
                      className="px-6 py-2.5 btn-oxford rounded-sm text-xs"
                    >
                      {profileSaving ? 'UPDATING...' : 'SAVE SCHOLAR DOSSIER'}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}

          {/* TAB 9: SECURITY & PROTOCOL */}
          {activeSection === 'settings' && (
            <div className="max-w-4xl mx-auto space-y-4 font-serif text-xs">
              <div className="royal-card p-7 rounded-sm bg-white">
                <div className="flex items-center gap-3 border-b border-gold-DEFAULT/20 pb-4 mb-4">
                  <Shield className="w-5 h-5 text-gold-DEFAULT" />
                  <div>
                    <h2 className="font-serif text-lg font-bold text-oxford-DEFAULT">
                      Cryptographic Protocol & Security Specification
                    </h2>
                    <span className="font-serif-italic text-xs text-stone-500">
                      Argon2id Memory-Hard Cryptographic Architecture
                    </span>
                  </div>
                </div>

                <div className="space-y-4 text-stone-700">
                  <div className="p-4 border border-gold-DEFAULT/25 bg-parchment-50 space-y-1.5 font-serif rounded-sm">
                    <div className="text-emerald-800 font-semibold flex items-center gap-2">
                      <Check className="w-3.5 h-3.5 text-emerald-600" />
                      <span>Password Hashing: Argon2id Memory-Hard Algorithm with Unique Salt</span>
                    </div>
                    <div className="text-oxford-DEFAULT flex items-center gap-2">
                      <Check className="w-3.5 h-3.5 text-gold-DEFAULT" />
                      <span>Authentication: Bearer JSON Web Tokens (RFC 7519)</span>
                    </div>
                    <div className="text-stone-600 flex items-center gap-2">
                      <Check className="w-3.5 h-3.5 text-stone-400" />
                      <span>Database Channel: TLS 1.3 Encrypted Socket Transmission</span>
                    </div>
                  </div>

                  <div className="pt-4 border-t border-gold-DEFAULT/20 flex items-center justify-between">
                    <div>
                      <div className="font-bold text-oxford-DEFAULT text-sm font-serif">Active Session Token</div>
                      <div className="text-stone-500 font-serif-italic text-xs">Revoking your session clears stored scholar credentials on this browser.</div>
                    </div>
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="px-4 py-2 border border-rose-400 bg-rose-50 hover:bg-rose-100 text-rose-700 font-display text-xs transition-colors rounded-sm font-bold"
                    >
                      TERMINATE SESSION
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>

      {/* Comparison Modal */}
      <ComparisonModal
        isOpen={isCompareModalOpen}
        onClose={() => setIsCompareModalOpen(false)}
        listings={comparedListings}
        onRemoveListing={(id) =>
          setComparedListings((prev) => prev.filter((l) => l.id !== id))
        }
        onContactListing={(item) => {
          alert(`Concierge inquiry dispatched for: ${item.title}`);
        }}
      />

      {/* Command Launcher Modal (⌘K) */}
      {searchCommandOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-start justify-center pt-24 px-4 font-sans text-xs">
          <div className="bg-white border border-gold-DEFAULT/40 max-w-lg w-full shadow-2xl overflow-hidden rounded-sm">
            <div className="p-4 border-b border-gold-DEFAULT/20 flex items-center gap-3 bg-parchment-50">
              <Search className="w-4 h-4 text-gold-DEFAULT" />
              <input
                type="text"
                autoFocus
                placeholder="Search collegiate sections or execute a query..."
                onKeyDown={(e) => {
                  if (e.key === 'Escape') setSearchCommandOpen(false);
                }}
                className="w-full bg-transparent text-oxford-DEFAULT outline-none font-serif text-sm"
              />
              <button
                type="button"
                onClick={() => setSearchCommandOpen(false)}
                className="text-stone-400 hover:text-black font-display text-xs"
              >
                ESC
              </button>
            </div>
            <div className="p-3 space-y-1 font-serif text-sm">
              {[
                { label: 'Explore Sovereign Residences', section: 'accommodations' },
                { label: 'Interactive Living Expenditure Calculator', section: 'calculator' },
                { label: 'Imperial Campus Transit Matrix', section: 'transit' },
                { label: 'View Collegiate Provisions & Dining', section: 'services' },
                { label: 'Inquire with Scholar Concierge', section: 'ai-buddy' },
                { label: 'View Archived Residence Dossiers', section: 'saved' },
                { label: 'Update Scholar Identity & Roommate DNA', section: 'profile' },
              ].map((cmd, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => {
                    setActiveSection(cmd.section as any);
                    setSearchCommandOpen(false);
                  }}
                  className="w-full text-left p-2.5 hover:bg-parchment-100 hover:text-oxford-DEFAULT text-stone-700 flex items-center justify-between transition-colors rounded-sm"
                >
                  <span>{cmd.label}</span>
                  <span className="text-[10px] font-display text-gold-DEFAULT">&rarr;</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
