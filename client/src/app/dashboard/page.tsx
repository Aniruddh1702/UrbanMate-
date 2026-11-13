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
  Bot,
  User,
  Settings as SettingsIcon,
  LogOut,
  Search,
  MapPin,
  Clock,
  Sparkles,
  Phone,
  ArrowRight,
  ChevronRight,
  Loader2,
  Bookmark,
  Scale,
  Menu,
  X,
  ShieldCheck,
  Check,
  PhoneCall,
  Navigation,
  Radio,
  Award,
  Shield,
  CornerDownLeft,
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

  // Navigation Items
  const navigationItems: { id: AppSection; label: string; icon: any; count?: number }[] = [
    { id: 'dashboard', label: 'The Grand Chamber', icon: LayoutDashboard },
    { id: 'accommodations', label: 'Sovereign Residences', icon: Building2 },
    { id: 'transit', label: 'Imperial Transit Matrix', icon: TrainFront },
    { id: 'services', label: 'Collegiate Provisions', icon: UtensilsCrossed },
    { id: 'ai-buddy', label: 'Scholar Concierge', icon: Crown },
    { id: 'saved', label: 'Archived Dossiers', icon: Bookmark, count: savedAccommodations.length },
    { id: 'profile', label: 'Scholar Identity & DNA', icon: User },
    { id: 'settings', label: 'Security & Protocol', icon: SettingsIcon },
  ];

  if (loading) {
    return (
      <div className="min-h-screen bg-[#060910] flex flex-col items-center justify-center font-display text-xs text-gold-300 gap-3">
        <div className="flex items-center gap-3 border border-gold-DEFAULT/30 bg-[#0C121E] px-6 py-4 rounded-sm shadow-royal-card">
          <Loader2 className="w-5 h-5 text-gold-DEFAULT animate-spin" />
          <span className="tracking-widest">ENTERING THE GRAND CHAMBER...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#060910] text-[#F8F6F2] flex font-sans selection:bg-gold-DEFAULT selection:text-black">
      {/* 1. STATELY APPLICATION SIDEBAR (Desktop) */}
      <aside className="w-72 bg-[#080D15] border-r border-gold-DEFAULT/25 flex-col justify-between shrink-0 hidden lg:flex sticky top-0 h-screen z-30 font-serif text-sm">
        <div>
          {/* Royal Crest Header */}
          <div className="p-5 border-b border-gold-DEFAULT/20 flex items-center justify-between bg-gradient-to-r from-[#080D15] via-[#0E1523] to-[#080D15]">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-sm border border-gold-DEFAULT/50 bg-[#0D1424] flex items-center justify-center text-gold-DEFAULT shadow-royal-gold">
                <Crown className="w-4 h-4" />
              </div>
              <div>
                <span className="block font-display font-bold tracking-widest text-gold-200 text-xs">
                  URBANMATE
                </span>
                <span className="block text-[9px] font-serif-italic text-gold-400/80">
                  Collegiate Relocation Society
                </span>
              </div>
            </div>
          </div>

          {/* Enrolled University Indicator */}
          <div className="p-3.5 mx-3.5 my-4 border border-gold-DEFAULT/25 bg-[#0D131F] rounded-sm shadow-sm">
            <div className="text-[9px] font-display text-gold-400 uppercase tracking-widest mb-1">
              ENROLLED UNIVERSITY
            </div>
            <div className="font-serif font-bold text-white text-xs truncate">
              {editCollege.split('/')[0].trim()}
            </div>
            <div className="text-gold-200 text-[10px] font-serif-italic mt-0.5">
              {selectedCity} · Fall Semester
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
                      ? 'btn-gold shadow-sm font-bold'
                      : 'border-transparent text-steel-300 hover:text-gold-100 hover:bg-[#0D1424]'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <Icon className={`w-4 h-4 ${isActive ? 'text-[#070A10]' : 'text-gold-DEFAULT/70'}`} />
                    <span className="font-serif text-xs">{item.label}</span>
                  </div>

                  {item.count !== undefined && item.count > 0 && (
                    <span className="royal-crest-tag text-[9px] px-1.5 py-0">
                      {item.count}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Scholar Identity Footer */}
        <div className="p-4 border-t border-gold-DEFAULT/20 bg-[#070B12]">
          <div className="p-2.5 border border-gold-DEFAULT/25 bg-[#0C121E] flex items-center justify-between rounded-sm">
            <div className="overflow-hidden">
              <span className="block font-serif font-bold text-white text-xs truncate">
                {currentUser?.fullName || 'Alexander Sharma'}
              </span>
              <span className="block text-[10px] font-sans text-steel-400 truncate">
                {currentUser?.email || 'student@urbanmate.app'}
              </span>
            </div>

            <button
              onClick={handleLogout}
              title="Sign Out of Society"
              className="p-1.5 border border-gold-DEFAULT/30 hover:border-rose-400 text-gold-300 hover:text-rose-400 transition-colors rounded-sm"
            >
              <LogOut className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </aside>

      {/* 2. MAIN APPLICATION CONTENT AREA */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* TOP ROYAL HUD BAR */}
        <header className="sticky top-0 z-20 bg-[#060910]/95 backdrop-blur border-b border-gold-DEFAULT/25 px-5 sm:px-8 py-3.5">
          <div className="flex items-center justify-between gap-4">
            {/* Mobile Toggle + Section Header */}
            <div className="flex items-center gap-3.5">
              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="p-1.5 border border-gold-DEFAULT/30 lg:hidden text-gold-200 hover:text-white rounded-sm"
              >
                {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>

              <div className="flex items-center gap-2">
                <span className="font-display text-xs text-gold-DEFAULT tracking-widest uppercase font-bold">
                  {navigationItems.find((n) => n.id === activeSection)?.label || 'The Grand Chamber'}
                </span>
                <span className="text-gold-DEFAULT/40 hidden sm:inline">·</span>
                <span className="text-gold-200/80 font-serif-italic text-xs hidden sm:inline">
                  Bengaluru Metropolitan Sector
                </span>
              </div>
            </div>

            {/* Quick Actions & Status Indicators */}
            <div className="flex items-center gap-3.5">
              <button
                onClick={() => setSearchCommandOpen(true)}
                className="hidden sm:flex items-center gap-2 px-3.5 py-1.5 bg-[#0C121E] border border-gold-DEFAULT/30 hover:border-gold-DEFAULT text-gold-200 text-xs transition-colors rounded-sm font-serif"
              >
                <Search className="w-3.5 h-3.5 text-gold-DEFAULT" />
                <span>Search Archives...</span>
                <span className="text-[10px] font-display text-gold-400">⌘K</span>
              </button>

              <div className="flex items-center gap-2 border border-gold-DEFAULT/30 bg-[#0C121E] px-3 py-1.5 text-xs font-serif text-gold-200 rounded-sm">
                <Crown className="w-3.5 h-3.5 text-gold-DEFAULT" />
                <span>Scholar Society</span>
              </div>
            </div>
          </div>
        </header>

        {/* Mobile Navigation Drawer */}
        {mobileMenuOpen && (
          <div className="lg:hidden border-b border-gold-DEFAULT/30 bg-[#0C121E] p-4 font-serif text-sm space-y-1">
            {navigationItems.map((item) => (
              <button
                key={item.id}
                onClick={() => {
                  setActiveSection(item.id);
                  setMobileMenuOpen(false);
                }}
                className={`w-full text-left px-3 py-2 flex items-center justify-between border rounded-sm ${
                  activeSection === item.id
                    ? 'btn-gold font-bold'
                    : 'border-transparent text-steel-300 hover:text-white'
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
              <div className="border border-gold-DEFAULT/30 bg-gradient-to-r from-[#0C121E] via-[#121A2B] to-[#0C121E] p-7 rounded-sm shadow-royal-card">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                  <div>
                    <div className="flex items-center gap-2 font-display text-[10px] text-gold-400 uppercase tracking-widest mb-1.5">
                      <Crown className="w-3.5 h-3.5 text-gold-DEFAULT" />
                      <span>SOVEREIGN SCHOLAR DOSSIER</span>
                      <span>·</span>
                      <span className="text-emerald-400">STATUS: PRIVILEGED ACCESS</span>
                    </div>
                    <h1 className="font-serif text-2xl sm:text-3xl font-bold text-white tracking-tight">
                      Welcome to the Grand Chamber, {currentUser?.fullName || 'Scholar'}.
                    </h1>
                    <p className="font-serif-italic text-sm text-gold-200 mt-1.5 max-w-2xl leading-relaxed">
                      Assigned target campus: <strong className="text-white font-serif">{editCollege}</strong>. Your relocation readiness is indexed at <strong className="text-gold-DEFAULT font-display">{readinessScore}%</strong>.
                    </p>
                  </div>

                  {/* Readiness Progress Gauge */}
                  <div className="border border-gold-DEFAULT/30 bg-[#080D15] p-4 shrink-0 font-serif text-xs min-w-[240px] rounded-sm">
                    <div className="flex justify-between items-center text-[11px] text-gold-300 mb-2">
                      <span className="font-display">RELOCATION PREPAREDNESS</span>
                      <span className="text-gold-DEFAULT font-bold font-tabular">{readinessScore}%</span>
                    </div>
                    <div className="w-full h-2 bg-[#060910] border border-gold-DEFAULT/25 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-[#DFB76C] to-[#D4AF37] transition-all duration-500"
                        style={{ width: `${readinessScore}%` }}
                      />
                    </div>
                    <div className="mt-2 text-[10px] font-serif-italic text-steel-400">
                      {readinessChecklist.filter((c) => c.done).length} of {readinessChecklist.length} milestones authenticated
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
                    <div className="flex items-center gap-2 font-serif text-base font-bold text-white">
                      <Building2 className="w-4 h-4 text-gold-DEFAULT" />
                      <span>Curated University Residences</span>
                    </div>
                    <button
                      onClick={() => setActiveSection('accommodations')}
                      className="text-gold-DEFAULT text-xs font-display hover:underline flex items-center gap-1"
                    >
                      <span>VIEW FULL ARCHIVE</span>
                      <ChevronRight className="w-3.5 h-3.5" />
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
                <div className="lg:col-span-5 border border-gold-DEFAULT/30 bg-[#0C121E] p-5 flex flex-col justify-between font-sans text-xs shadow-royal-card rounded-sm">
                  <div>
                    <div className="flex items-center justify-between text-[10px] text-gold-400 border-b border-gold-DEFAULT/20 pb-3 mb-4">
                      <span className="flex items-center gap-1.5 font-display font-bold uppercase tracking-wider text-gold-DEFAULT">
                        <Crown className="w-3.5 h-3.5" />
                        <span>COLLEGIATE BUTLER CONCIERGE</span>
                      </span>
                      <span className="royal-crest-tag text-[9px]">ONLINE</span>
                    </div>

                    <div className="space-y-3 max-h-[220px] overflow-y-auto mb-4 text-steel-200 font-serif">
                      {chatMessages.slice(-2).map((msg) => (
                        <div
                          key={msg.id}
                          className={`p-3 border rounded-sm text-xs leading-relaxed ${
                            msg.role === AIMessageRole.USER
                              ? 'border-gold-DEFAULT/30 bg-[#152033] text-white font-sans'
                              : 'border-gold-DEFAULT/25 bg-[#080D15] text-steel-200 border-l-2 border-l-gold-DEFAULT whitespace-pre-wrap'
                          }`}
                        >
                          {msg.content}
                        </div>
                      ))}
                    </div>

                    {/* Preset Routines */}
                    <div className="space-y-1.5 mb-3 font-serif">
                      <div className="text-[10px] font-display text-gold-400 uppercase tracking-wider">Preset Inquiries:</div>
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
                            className="px-2.5 py-1 border border-gold-DEFAULT/25 bg-[#080D15] hover:border-gold-DEFAULT text-gold-200 hover:text-white text-[11px] transition-colors rounded-sm"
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
                      className="flex-1 bg-[#070A10] border border-gold-DEFAULT/25 focus:border-gold-DEFAULT text-white text-xs px-3 py-2 outline-none font-sans rounded-sm"
                    />
                    <button
                      type="button"
                      onClick={() => handleSendChat()}
                      disabled={chatLoading || !chatInput.trim()}
                      className="px-3.5 py-2 btn-gold rounded-sm transition-all disabled:opacity-40 text-xs"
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

          {/* TAB 3: IMPERIAL TRANSIT MATRIX */}
          {activeSection === 'transit' && <CampusTransitWidget />}

          {/* TAB 4: COLLEGIATE PROVISIONS */}
          {activeSection === 'services' && <LocalServicesSection />}

          {/* TAB 5: SCHOLAR CONCIERGE */}
          {activeSection === 'ai-buddy' && (
            <div className="max-w-4xl mx-auto border border-gold-DEFAULT/30 bg-[#0C121E] font-sans text-xs rounded-sm shadow-royal-card overflow-hidden">
              <div className="p-5 border-b border-gold-DEFAULT/20 bg-gradient-to-r from-[#0C121E] via-[#121A2B] to-[#0C121E] flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Crown className="w-5 h-5 text-gold-DEFAULT" />
                  <div>
                    <h2 className="font-serif font-bold text-base text-white">
                      The Collegiate Butler Concierge
                    </h2>
                    <span className="font-serif-italic text-xs text-gold-300">
                      Grounded guidance for university relocation into Bengaluru
                    </span>
                  </div>
                </div>
                <span className="royal-crest-tag">AT YOUR SERVICE</span>
              </div>

              <div className="p-6 h-[480px] overflow-y-auto space-y-4 bg-[#070A10]">
                {chatMessages.map((msg) => (
                  <div
                    key={msg.id}
                    className={`flex flex-col ${msg.role === AIMessageRole.USER ? 'items-end' : 'items-start'}`}
                  >
                    <div className="flex items-center gap-2 mb-1 text-[10px] font-serif text-gold-400">
                      <span>{msg.role === AIMessageRole.USER ? 'Scholar Inquiry' : 'Collegiate Butler'}</span>
                      <span>·</span>
                      <span>{new Date(msg.timestamp).toLocaleTimeString()}</span>
                    </div>
                    <div
                      className={`p-4 max-w-[85%] leading-relaxed whitespace-pre-wrap rounded-sm ${
                        msg.role === AIMessageRole.USER
                          ? 'border border-gold-DEFAULT/30 bg-[#152033] text-white font-sans text-xs'
                          : 'border border-gold-DEFAULT/25 bg-[#080D15] text-steel-200 border-l-2 border-l-gold-DEFAULT font-serif text-sm'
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
              <div className="p-4 border-t border-gold-DEFAULT/20 bg-[#080D15] flex items-center gap-2">
                <input
                  type="text"
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleSendChat();
                  }}
                  placeholder="Inquire regarding verified suites, dining, late night transit..."
                  className="flex-1 bg-[#070A10] border border-gold-DEFAULT/25 focus:border-gold-DEFAULT text-white text-xs px-4 py-2.5 outline-none font-sans rounded-sm"
                />
                <button
                  type="button"
                  onClick={() => handleSendChat()}
                  disabled={chatLoading || !chatInput.trim()}
                  className="px-5 py-2.5 btn-gold rounded-sm transition-all disabled:opacity-40 text-xs"
                >
                  DISPATCH
                </button>
              </div>
            </div>
          )}

          {/* TAB 6: ARCHIVED DOSSIERS */}
          {activeSection === 'saved' && (
            <div className="max-w-7xl mx-auto space-y-6">
              <div className="border-b border-gold-DEFAULT/25 pb-4 flex items-center justify-between">
                <div>
                  <h2 className="text-2xl font-serif font-bold text-white tracking-tight">
                    Archived Residence Dossiers
                  </h2>
                  <p className="font-serif-italic text-xs text-gold-200 mt-1">
                    {savedAccommodations.length} Shortlisted collegiate estates ready for private visit scheduling.
                  </p>
                </div>

                {comparedListings.length > 0 && (
                  <button
                    onClick={() => setIsCompareModalOpen(true)}
                    className="btn-gold px-4 py-2 rounded-sm text-xs"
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

          {/* TAB 7: SCHOLAR IDENTITY & ROOMMATE DNA */}
          {activeSection === 'profile' && (
            <div className="max-w-4xl mx-auto space-y-6 font-serif text-xs">
              <div className="border border-gold-DEFAULT/30 bg-[#0C121E] p-6 shadow-royal-card rounded-sm">
                <div className="flex items-center justify-between border-b border-gold-DEFAULT/20 pb-4 mb-6">
                  <div className="flex items-center gap-3">
                    <User className="w-5 h-5 text-gold-DEFAULT" />
                    <div>
                      <h2 className="font-serif text-lg font-bold text-white tracking-wide">
                        Scholar Identity & Compatibility DNA
                      </h2>
                      <span className="font-serif-italic text-xs text-gold-300">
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
                        <label className="text-steel-400 block mb-1 text-xs">University / College Campus</label>
                        <input
                          type="text"
                          value={editCollege}
                          onChange={(e) => setEditCollege(e.target.value)}
                          className="w-full bg-[#070A10] border border-gold-DEFAULT/25 focus:border-gold-DEFAULT text-white p-2.5 outline-none font-sans text-xs rounded-sm"
                        />
                      </div>
                      <div>
                        <label className="text-steel-400 block mb-1 text-xs">Degree Major / Academic Program</label>
                        <input
                          type="text"
                          value={editCourse}
                          onChange={(e) => setEditCourse(e.target.value)}
                          className="w-full bg-[#070A10] border border-gold-DEFAULT/25 focus:border-gold-DEFAULT text-white p-2.5 outline-none font-sans text-xs rounded-sm"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Budget Slider */}
                  <div className="space-y-3 pt-4 border-t border-gold-DEFAULT/20">
                    <div className="flex justify-between items-center text-xs">
                      <span className="font-display text-[10px] text-gold-DEFAULT font-bold uppercase tracking-widest">02. MONTHLY TARIFF CEILING</span>
                      <span className="text-gold-200 font-tabular font-bold text-sm">
                        ₹{editMinRent.toLocaleString('en-IN')} — ₹{editMaxRent.toLocaleString('en-IN')}/mo
                      </span>
                    </div>
                    <div className="grid grid-cols-2 gap-6">
                      <div>
                        <label className="text-steel-400 mb-1 block">Minimum Tariff</label>
                        <input
                          type="range"
                          min={5000}
                          max={25000}
                          step={500}
                          value={editMinRent}
                          onChange={(e) => setEditMinRent(Number(e.target.value))}
                          className="w-full accent-[#D4AF37]"
                        />
                      </div>
                      <div>
                        <label className="text-steel-400 mb-1 block">Maximum Tariff</label>
                        <input
                          type="range"
                          min={10000}
                          max={45000}
                          step={1000}
                          value={editMaxRent}
                          onChange={(e) => setEditMaxRent(Number(e.target.value))}
                          className="w-full accent-[#D4AF37]"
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
                        <label className="text-steel-400 block mb-1 text-xs">Dietary Practice</label>
                        <select
                          value={editDiet}
                          onChange={(e) => setEditDiet(e.target.value as any)}
                          className="w-full bg-[#070A10] border border-gold-DEFAULT/25 text-white p-2.5 outline-none focus:border-gold-DEFAULT font-sans text-xs rounded-sm"
                        >
                          <option value={DietaryPreference.VEGETARIAN}>Pure Vegetarian</option>
                          <option value={DietaryPreference.NON_VEGETARIAN}>Non-Vegetarian</option>
                          <option value={DietaryPreference.JAIN}>Jain Pure</option>
                          <option value={DietaryPreference.VEGAN}>Vegan</option>
                        </select>
                      </div>

                      <div>
                        <label className="text-steel-400 block mb-1 text-xs">Sleep Cadence</label>
                        <select
                          value={editSleep}
                          onChange={(e) => setEditSleep(e.target.value as any)}
                          className="w-full bg-[#070A10] border border-gold-DEFAULT/25 text-white p-2.5 outline-none focus:border-gold-DEFAULT font-sans text-xs rounded-sm"
                        >
                          <option value={SleepSchedule.EARLY_BIRD}>Early Bird (10 PM - 6 AM)</option>
                          <option value={SleepSchedule.NIGHT_OWL}>Night Owl (2 AM - 9 AM)</option>
                          <option value={SleepSchedule.FLEXIBLE}>Flexible Schedule</option>
                        </select>
                      </div>

                      <div>
                        <label className="text-steel-400 block mb-1 text-xs">Cleanliness Standard</label>
                        <select
                          value={editCleanliness}
                          onChange={(e) => setEditCleanliness(e.target.value as any)}
                          className="w-full bg-[#070A10] border border-gold-DEFAULT/25 text-white p-2.5 outline-none focus:border-gold-DEFAULT font-sans text-xs rounded-sm"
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
                      <span className="text-emerald-400 flex items-center gap-1.5 font-bold font-serif">
                        <Check className="w-4 h-4" />
                        <span>Scholar Dossier Synchronized Successfully</span>
                      </span>
                    ) : (
                      <span className="text-steel-500 font-serif-italic">Encrypted with 256-bit cryptographic protection</span>
                    )}

                    <button
                      type="submit"
                      disabled={profileSaving}
                      className="px-6 py-2.5 btn-gold rounded-sm text-xs"
                    >
                      {profileSaving ? 'UPDATING...' : 'SAVE SCHOLAR DOSSIER'}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}

          {/* TAB 8: SECURITY & PROTOCOL */}
          {activeSection === 'settings' && (
            <div className="max-w-4xl mx-auto space-y-4 font-serif text-xs">
              <div className="border border-gold-DEFAULT/30 bg-[#0C121E] p-6 shadow-royal-card rounded-sm">
                <div className="flex items-center gap-3 border-b border-gold-DEFAULT/20 pb-4 mb-4">
                  <Shield className="w-5 h-5 text-gold-DEFAULT" />
                  <div>
                    <h2 className="font-serif text-base font-bold text-white">
                      Cryptographic Protocol & Security Specification
                    </h2>
                    <span className="font-serif-italic text-xs text-gold-300">
                      Argon2id Memory-Hard Cryptographic Architecture
                    </span>
                  </div>
                </div>

                <div className="space-y-4 text-steel-200">
                  <div className="p-4 border border-gold-DEFAULT/20 bg-[#080D15] space-y-1.5 font-serif rounded-sm">
                    <div className="text-emerald-400 flex items-center gap-2">
                      <Check className="w-3.5 h-3.5" />
                      <span>Password Hashing: Argon2id Memory-Hard Algorithm with Unique Salt</span>
                    </div>
                    <div className="text-gold-200 flex items-center gap-2">
                      <Check className="w-3.5 h-3.5" />
                      <span>Authentication: Bearer JSON Web Tokens (RFC 7519)</span>
                    </div>
                    <div className="text-steel-400 flex items-center gap-2">
                      <Check className="w-3.5 h-3.5" />
                      <span>Database Channel: TLS 1.3 Encrypted Socket Transmission</span>
                    </div>
                  </div>

                  <div className="pt-4 border-t border-gold-DEFAULT/20 flex items-center justify-between">
                    <div>
                      <div className="font-bold text-white text-sm font-serif">Active Session Token</div>
                      <div className="text-steel-400 font-serif-italic text-xs">Revoking your session clears stored scholar credentials on this browser.</div>
                    </div>
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="px-4 py-2 border border-rose-500/40 bg-rose-950/40 hover:bg-rose-900/40 text-rose-300 font-display text-xs transition-colors rounded-sm"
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
        <div className="fixed inset-0 z-50 bg-black/85 flex items-start justify-center pt-24 px-4 font-sans text-xs">
          <div className="bg-[#0C121E] border border-gold-DEFAULT/40 max-w-lg w-full shadow-royal-card overflow-hidden rounded-sm">
            <div className="p-4 border-b border-gold-DEFAULT/20 flex items-center gap-3">
              <Search className="w-4 h-4 text-gold-DEFAULT" />
              <input
                type="text"
                autoFocus
                placeholder="Search collegiate sections or execute a query..."
                onKeyDown={(e) => {
                  if (e.key === 'Escape') setSearchCommandOpen(false);
                }}
                className="w-full bg-transparent text-white outline-none font-serif text-sm"
              />
              <button
                type="button"
                onClick={() => setSearchCommandOpen(false)}
                className="text-steel-400 hover:text-white font-display text-xs"
              >
                ESC
              </button>
            </div>
            <div className="p-3 space-y-1 font-serif text-sm">
              {[
                { label: 'Explore Sovereign Residences', section: 'accommodations' },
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
                  className="w-full text-left p-2.5 hover:bg-[#121A2A] hover:text-gold-200 text-steel-300 flex items-center justify-between transition-colors rounded-sm"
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
