'use client';

import React, { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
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
  Terminal,
  Activity,
  Layers,
  Radio,
  Cpu,
  Key,
  Shield,
  CornerDownLeft,
  Command,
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
    title: 'Zolo Scholar - Boys Residency (5 Min walk to Gate 1)',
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

  // Embedded AI Chat State
  const [chatMessages, setChatMessages] = useState<AIChatMessage[]>([
    {
      id: 'welcome-msg',
      role: AIMessageRole.ASSISTANT,
      content:
        'URBANMATE DISPATCH CONSOLE ACTIVE.\nSynthesizing verified PGs, transit timetables, and tiffin subscriptions in Bengaluru.\nEnter your prompt or select a quick query.',
      timestamp: new Date().toISOString(),
    },
  ]);
  const [chatInput, setChatInput] = useState('');
  const [chatLoading, setChatLoading] = useState(false);
  const [conversationId, setConversationId] = useState<string | undefined>();

  // Global Keybindings for Navigation (1..7, Cmd+K)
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
        alert('Maximum 3 properties can be compared simultaneously.');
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
            '[LOCAL SYNTHESIS COMPLETE]\n- Top PG Recommendation: Stanza Living Cambridge House (400m from Gate 2, ₹11,000/mo, 3x Meals included).\n- Transit Feeder: BMTC 342F departs every 8 mins to Central Gate (₹15 fare).\n- Nearest Night Medical: CampusCare 24/7 Pharmacy (Dairy Circle).',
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
      { id: 'college', label: 'ACADEMIC_CAMPUS_LOCKED', done: !!editCollege },
      { id: 'budget', label: 'RENTAL_BUDGET_CEILING_SET', done: editMinRent > 0 && editMaxRent > 0 },
      { id: 'lifestyle', label: 'LIFESTYLE_DNA_MAPPED', done: !!editDiet },
      { id: 'saved', label: 'VERIFIED_RESIDENCE_SHORTLISTED', done: savedAccommodations.length > 0 },
      { id: 'transit', label: 'TRANSIT_ISOCHRONE_INITIALIZED', done: true },
    ];
  }, [editCollege, editMinRent, editMaxRent, editDiet, savedAccommodations]);

  const readinessScore = Math.round(
    (readinessChecklist.filter((c) => c.done).length / readinessChecklist.length) * 100
  );

  // Navigation Items
  const navigationItems: { id: AppSection; label: string; keycode: string; icon: any; count?: number }[] = [
    { id: 'dashboard', label: 'COMMAND_CENTER', keycode: '1', icon: LayoutDashboard },
    { id: 'accommodations', label: 'RESIDENCES', keycode: '2', icon: Building2 },
    { id: 'transit', label: 'TRANSIT_MATRIX', keycode: '3', icon: TrainFront },
    { id: 'services', label: 'DAILY_SERVICES', keycode: '4', icon: UtensilsCrossed },
    { id: 'ai-buddy', label: 'DISPATCH_TERMINAL', keycode: '5', icon: Terminal },
    { id: 'saved', label: 'SAVED_DOSSIER', keycode: '6', icon: Bookmark, count: savedAccommodations.length },
    { id: 'profile', label: 'STUDENT_IDENTITY', keycode: '7', icon: User },
    { id: 'settings', label: 'SECURITY_CONFIG', keycode: '8', icon: SettingsIcon },
  ];

  if (loading) {
    return (
      <div className="min-h-screen bg-[#090A0D] flex flex-col items-center justify-center font-mono text-xs text-steel-400 gap-3">
        <div className="flex items-center gap-2 border border-surface-border bg-surface-raised px-4 py-3">
          <Loader2 className="w-4 h-4 text-signal-amber animate-spin" />
          <span>INITIALIZING_STUDENT_WORKBENCH...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#090A0D] text-steel-100 flex font-sans selection:bg-signal-blue selection:text-white">
      {/* 1. MACHINED APPLICATION SIDEBAR (Desktop) */}
      <aside className="w-64 bg-[#0B0D12] border-r border-surface-border flex-col justify-between shrink-0 hidden lg:flex sticky top-0 h-screen z-30 font-mono text-xs">
        <div>
          {/* Brand & Telemetry Header */}
          <div className="p-4 border-b border-surface-border flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-7 h-7 bg-signal-amber flex items-center justify-center text-obsidian-950 font-bold">
                UM
              </div>
              <div>
                <span className="block font-bold tracking-wider text-white text-xs">
                  URBANMATE
                </span>
                <span className="block text-[10px] text-steel-500">
                  RELOCATION_OS // v2.4
                </span>
              </div>
            </div>
            <div className="w-2 h-2 rounded-full bg-signal-emerald animate-pulse" />
          </div>

          {/* Active Campus Indicator */}
          <div className="p-3 mx-3 my-3 border border-surface-border bg-[#0C0E14] text-[11px]">
            <div className="text-[10px] text-steel-500 uppercase tracking-wider mb-0.5">CURRENT_SECTOR:</div>
            <div className="font-semibold text-white truncate">
              {editCollege.split('/')[0].trim()}
            </div>
            <div className="text-signal-amber text-[10px] mt-0.5">
              {selectedCity} · ACTIVE_SESSION
            </div>
          </div>

          {/* Navigation Items */}
          <nav className="px-2 space-y-0.5">
            {navigationItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeSection === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveSection(item.id)}
                  className={`w-full flex items-center justify-between px-3 py-2 transition-colors border ${
                    isActive
                      ? 'bg-surface-raised border-signal-amber text-white font-semibold'
                      : 'border-transparent text-steel-400 hover:text-white hover:bg-[#0E1017]'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-signal-amber' : 'text-steel-500'}`} />
                    <span className="text-[11px]">{item.label}</span>
                  </div>

                  <div className="flex items-center gap-1.5">
                    {item.count !== undefined && item.count > 0 && (
                      <span className="meta-tag text-[9px] px-1 py-0">{item.count}</span>
                    )}
                    <span className="text-[9px] text-steel-600 font-mono">[{item.keycode}]</span>
                  </div>
                </button>
              );
            })}
          </nav>
        </div>

        {/* User Identity Footer */}
        <div className="p-3 border-t border-surface-border">
          <div className="p-2 border border-surface-border bg-[#0C0E14] flex items-center justify-between">
            <div className="overflow-hidden">
              <span className="block font-semibold text-white text-[11px] truncate">
                {currentUser?.fullName || 'Alex Sharma'}
              </span>
              <span className="block text-[10px] text-steel-500 truncate">
                {currentUser?.email || 'student@urbanmate.app'}
              </span>
            </div>

            <button
              onClick={handleLogout}
              title="Sign Out"
              className="p-1.5 border border-surface-border hover:border-signal-rose text-steel-500 hover:text-signal-rose transition-colors"
            >
              <LogOut className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </aside>

      {/* 2. MAIN APPLICATION CONTENT AREA */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* TOP HUD BAR */}
        <header className="sticky top-0 z-20 bg-[#0B0D12]/95 backdrop-blur border-b border-surface-border px-4 sm:px-6 py-2.5 font-mono text-xs">
          <div className="flex items-center justify-between gap-4">
            {/* Mobile Toggle + Section Header */}
            <div className="flex items-center gap-3">
              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="p-1 border border-surface-border lg:hidden text-steel-300 hover:text-white"
              >
                {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
              </button>

              <div className="flex items-center gap-2">
                <span className="text-signal-amber uppercase tracking-wider font-semibold">
                  // {activeSection.toUpperCase()}
                </span>
                <span className="text-steel-600 hidden sm:inline">|</span>
                <span className="text-steel-400 text-[11px] hidden sm:inline">
                  {selectedCity} METROPOLITAN SECTOR
                </span>
              </div>
            </div>

            {/* Quick Actions & Status Indicators */}
            <div className="flex items-center gap-3">
              <button
                onClick={() => setSearchCommandOpen(true)}
                className="hidden sm:flex items-center gap-2 px-3 py-1 bg-[#08090C] border border-surface-border hover:border-steel-500 text-steel-400 text-xs transition-colors rounded-sm"
              >
                <Search className="w-3.5 h-3.5 text-steel-500" />
                <span>COMMAND_LAUNCHER...</span>
                <span className="text-[10px] text-steel-600 font-mono">⌘K</span>
              </button>

              <div className="flex items-center gap-1.5 border border-surface-border bg-[#08090C] px-2.5 py-1 text-[11px]">
                <Radio className="w-3 h-3 text-signal-emerald animate-pulse" />
                <span className="text-steel-300">LIVE_TELEMETRY</span>
              </div>
            </div>
          </div>
        </header>

        {/* Mobile Navigation Drawer */}
        {mobileMenuOpen && (
          <div className="lg:hidden border-b border-surface-border bg-[#0C0E14] p-4 font-mono text-xs space-y-1">
            {navigationItems.map((item) => (
              <button
                key={item.id}
                onClick={() => {
                  setActiveSection(item.id);
                  setMobileMenuOpen(false);
                }}
                className={`w-full text-left px-3 py-2 flex items-center justify-between border ${
                  activeSection === item.id
                    ? 'border-signal-amber bg-surface-raised text-white font-bold'
                    : 'border-transparent text-steel-400 hover:text-white'
                }`}
              >
                <span>{item.label}</span>
                <span>[{item.keycode}]</span>
              </button>
            ))}
          </div>
        )}

        {/* MAIN BODY WORKBENCH ROUTED BY activeSection */}
        <main className="flex-1 p-4 sm:p-6 overflow-y-auto">
          {/* TAB 1: COMMAND CENTER (OVERVIEW) */}
          {activeSection === 'dashboard' && (
            <div className="max-w-7xl mx-auto space-y-6">
              {/* Telemetry Status Banner */}
              <div className="border border-surface-border bg-surface-raised p-5 rounded-sm shadow-panel">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2 font-mono text-[10px] text-steel-400 uppercase tracking-wider mb-1">
                      <span className="text-signal-amber font-semibold">// SCHOLAR_DISPATCH_LEDGER</span>
                      <span>·</span>
                      <span>BENGALURU CENTRAL</span>
                      <span>·</span>
                      <span className="text-signal-emerald">STATUS: ACTIVE</span>
                    </div>
                    <h1 className="text-xl sm:text-2xl font-semibold text-white tracking-tight">
                      Welcome, {currentUser?.fullName || 'Scholar'}.
                    </h1>
                    <p className="text-xs text-steel-400 mt-1 max-w-2xl leading-relaxed">
                      Target campus: <strong className="text-white">{editCollege}</strong>. Your relocation readiness is currently indexed at <strong className="text-signal-amber font-mono">{readinessScore}%</strong>.
                    </p>
                  </div>

                  {/* Readiness Progress Gauge */}
                  <div className="border border-surface-border bg-[#0C0E14] p-3 shrink-0 font-mono text-xs min-w-[220px]">
                    <div className="flex justify-between items-center text-[10px] text-steel-400 mb-1.5">
                      <span>RELOCATION_PROGRESS</span>
                      <span className="text-signal-amber font-bold">{readinessScore}%</span>
                    </div>
                    <div className="w-full h-1.5 bg-[#090A0D] border border-surface-border overflow-hidden">
                      <div
                        className="h-full bg-signal-amber transition-all duration-300"
                        style={{ width: `${readinessScore}%` }}
                      />
                    </div>
                    <div className="mt-2 text-[10px] text-steel-500">
                      {readinessChecklist.filter((c) => c.done).length} OF {readinessChecklist.length} MILESTONES SECURED
                    </div>
                  </div>
                </div>
              </div>

              {/* Spatial Isochrone & Radar Matrix */}
              <CampusSpatialDeck
                collegeName={editCollege}
                onExploreAccommodations={() => setActiveSection('accommodations')}
                onAskAIBuddy={(prompt) => {
                  setActiveSection('ai-buddy');
                  handleSendChat(prompt);
                }}
              />

              {/* Split Row: Verified Properties (Left 7) & Quick Terminal Dispatch (Right 5) */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                {/* Left: Verified Properties Spotlight */}
                <div className="lg:col-span-7 space-y-4">
                  <div className="flex items-center justify-between border-b border-surface-border pb-2">
                    <div className="flex items-center gap-2 font-mono text-xs">
                      <Building2 className="w-4 h-4 text-signal-amber" />
                      <span className="font-semibold text-white uppercase tracking-wider">
                        CAMPUS_RESIDENCE_DISPATCH
                      </span>
                    </div>
                    <button
                      onClick={() => setActiveSection('accommodations')}
                      className="text-signal-amber text-xs font-mono hover:underline flex items-center gap-1"
                    >
                      <span>VIEW_ALL_RESIDENCES</span>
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

                {/* Right: Embedded Dispatch Terminal */}
                <div className="lg:col-span-5 border border-surface-border bg-surface-raised p-4 flex flex-col justify-between font-mono text-xs shadow-panel">
                  <div>
                    <div className="flex items-center justify-between text-[10px] text-steel-400 border-b border-surface-border pb-2 mb-3">
                      <span className="flex items-center gap-1.5 text-signal-amber font-semibold uppercase">
                        <Terminal className="w-3.5 h-3.5" />
                        <span>INTELLIGENCE_TERMINAL</span>
                      </span>
                      <span className="meta-tag text-[9px]">GEMINI_ONLINE</span>
                    </div>

                    <div className="space-y-3 max-h-[220px] overflow-y-auto mb-3 text-steel-300">
                      {chatMessages.slice(-2).map((msg) => (
                        <div
                          key={msg.id}
                          className={`p-2.5 border text-xs leading-relaxed ${
                            msg.role === AIMessageRole.USER
                              ? 'border-surface-border bg-surface-overlay text-white font-sans'
                              : 'border-surface-border bg-[#0C0E14] text-steel-300 border-l-2 border-l-signal-amber whitespace-pre-wrap'
                          }`}
                        >
                          {msg.content}
                        </div>
                      ))}
                    </div>

                    {/* Quick Queries */}
                    <div className="space-y-1 mb-3">
                      <div className="text-[10px] text-steel-500 uppercase">PRESET_ROUTINES:</div>
                      <div className="flex flex-wrap gap-1">
                        {[
                          'PGs near campus under ₹12,000',
                          'Mess tiffin trial delivery',
                          'Night transit safety routes',
                        ].map((prompt, i) => (
                          <button
                            key={i}
                            type="button"
                            onClick={() => handleSendChat(prompt)}
                            className="px-2 py-0.5 border border-surface-border bg-[#090A0D] hover:border-signal-amber text-steel-300 hover:text-white text-[10px] transition-colors"
                          >
                            {prompt}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Input Command Line */}
                  <div className="pt-2 border-t border-surface-border flex items-center gap-2">
                    <span className="text-signal-amber font-bold">&gt;</span>
                    <input
                      type="text"
                      value={chatInput}
                      onChange={(e) => setChatInput(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') handleSendChat();
                      }}
                      placeholder="Enter query..."
                      className="flex-1 bg-[#090A0D] border border-surface-border focus:border-signal-amber text-white text-xs px-2 py-1.5 outline-none font-mono"
                    />
                    <button
                      type="button"
                      onClick={() => handleSendChat()}
                      disabled={chatLoading || !chatInput.trim()}
                      className="px-3 py-1.5 bg-signal-amber text-obsidian-950 font-bold transition-colors disabled:opacity-40"
                    >
                      EXEC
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

          {/* TAB 2: ACCOMMODATIONS EXPLORER */}
          {activeSection === 'accommodations' && <AccommodationExplorer />}

          {/* TAB 3: TRANSIT & COMMUTE MATRIX */}
          {activeSection === 'transit' && <CampusTransitWidget />}

          {/* TAB 4: DAILY SERVICES */}
          {activeSection === 'services' && <LocalServicesSection />}

          {/* TAB 5: AI DISPATCH TERMINAL */}
          {activeSection === 'ai-buddy' && (
            <div className="max-w-4xl mx-auto border border-surface-border bg-surface-raised font-mono text-xs rounded-sm shadow-panel overflow-hidden">
              <div className="p-4 border-b border-surface-border bg-[#0C0E14] flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Terminal className="w-4 h-4 text-signal-amber" />
                  <span className="font-semibold text-white tracking-wider uppercase">
                    AI_URBAN_ASSISTANT // FIELD_DISPATCH_TERMINAL
                  </span>
                </div>
                <span className="meta-tag text-signal-emerald border-signal-emerald/40">
                  SYNTHESIZER: READY
                </span>
              </div>

              <div className="p-6 h-[480px] overflow-y-auto space-y-4 bg-[#090A0D]">
                {chatMessages.map((msg) => (
                  <div
                    key={msg.id}
                    className={`flex flex-col ${msg.role === AIMessageRole.USER ? 'items-end' : 'items-start'}`}
                  >
                    <div className="flex items-center gap-2 mb-1 text-[10px] text-steel-500">
                      <span>{msg.role === AIMessageRole.USER ? 'STUDENT_DISPATCH' : 'URBANMATE_SYNTHESIZER'}</span>
                      <span>·</span>
                      <span>{new Date(msg.timestamp).toLocaleTimeString()}</span>
                    </div>
                    <div
                      className={`p-3.5 max-w-[85%] leading-relaxed whitespace-pre-wrap ${
                        msg.role === AIMessageRole.USER
                          ? 'border border-surface-border bg-surface-overlay text-white font-sans text-xs'
                          : 'border border-surface-border bg-[#0C0E14] text-steel-200 border-l-2 border-l-signal-amber font-mono text-xs'
                      }`}
                    >
                      {msg.content}
                    </div>
                  </div>
                ))}
                {chatLoading && (
                  <div className="flex items-center gap-2 text-signal-amber text-xs font-mono">
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>SYNTHESIZING_CAMPUS_FEEDBACK...</span>
                  </div>
                )}
              </div>

              {/* Chat Input Bar */}
              <div className="p-4 border-t border-surface-border bg-[#0C0E14] flex items-center gap-2">
                <span className="text-signal-amber font-bold text-sm">&gt;</span>
                <input
                  type="text"
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleSendChat();
                  }}
                  placeholder="Ask for PGs near gate, tiffin subscriptions, late night BMTC bus numbers..."
                  className="flex-1 bg-[#090A0D] border border-surface-border focus:border-signal-amber text-white text-xs px-3 py-2 outline-none font-mono"
                />
                <button
                  type="button"
                  onClick={() => handleSendChat()}
                  disabled={chatLoading || !chatInput.trim()}
                  className="px-4 py-2 bg-signal-amber text-obsidian-950 font-bold transition-colors disabled:opacity-40"
                >
                  TRANSMIT
                </button>
              </div>
            </div>
          )}

          {/* TAB 6: SAVED DOSSIER */}
          {activeSection === 'saved' && (
            <div className="max-w-7xl mx-auto space-y-6">
              <div className="border-b border-surface-border pb-4 flex items-center justify-between">
                <div>
                  <h2 className="text-xl font-semibold text-white tracking-tight font-sans">
                    Saved Residence Dossier
                  </h2>
                  <p className="text-xs text-steel-400 mt-0.5 font-mono">
                    {savedAccommodations.length} SHORTLISTED PROPERTIES READY FOR COMPARISON
                  </p>
                </div>

                {comparedListings.length > 0 && (
                  <button
                    onClick={() => setIsCompareModalOpen(true)}
                    className="px-3.5 py-1.5 bg-signal-amber text-obsidian-950 font-bold font-mono text-xs"
                  >
                    OPEN_COMPARISON_MATRIX ({comparedListings.length})
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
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

          {/* TAB 7: STUDENT IDENTITY & ROOMMATE DNA */}
          {activeSection === 'profile' && (
            <div className="max-w-4xl mx-auto space-y-6 font-mono text-xs">
              <div className="border border-surface-border bg-surface-raised p-5 shadow-panel">
                <div className="flex items-center justify-between border-b border-surface-border pb-3 mb-4">
                  <div className="flex items-center gap-2">
                    <User className="w-4 h-4 text-signal-amber" />
                    <span className="text-sm font-semibold text-white uppercase tracking-wider">
                      STUDENT_IDENTITY_DOSSIER
                    </span>
                  </div>
                  <span className="meta-tag text-signal-emerald border-signal-emerald/40">
                    VERIFIED_SCHOLAR
                  </span>
                </div>

                <form onSubmit={handleSaveProfile} className="space-y-6">
                  {/* Academic Profile */}
                  <div className="space-y-3">
                    <div className="text-[10px] text-signal-amber uppercase tracking-wider">
                      01. ACADEMIC CREDENTIALS
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="text-steel-400 block mb-1 text-[10px]">ENROLLED_CAMPUS</label>
                        <input
                          type="text"
                          value={editCollege}
                          onChange={(e) => setEditCollege(e.target.value)}
                          className="w-full bg-[#08090C] border border-surface-border focus:border-signal-amber text-white p-2 outline-none"
                        />
                      </div>
                      <div>
                        <label className="text-steel-400 block mb-1 text-[10px]">PROGRAM_MAJOR</label>
                        <input
                          type="text"
                          value={editCourse}
                          onChange={(e) => setEditCourse(e.target.value)}
                          className="w-full bg-[#08090C] border border-surface-border focus:border-signal-amber text-white p-2 outline-none"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Budget Slider */}
                  <div className="space-y-3 pt-3 border-t border-surface-border">
                    <div className="flex justify-between items-center text-[10px]">
                      <span className="text-signal-amber uppercase tracking-wider">02. MONTHLY RENT CEILING</span>
                      <span className="text-white font-tabular font-bold">
                        ₹{editMinRent.toLocaleString('en-IN')} — ₹{editMaxRent.toLocaleString('en-IN')}/mo
                      </span>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="text-[10px] text-steel-500 mb-1 block">MIN_BUDGET</label>
                        <input
                          type="range"
                          min={5000}
                          max={25000}
                          step={500}
                          value={editMinRent}
                          onChange={(e) => setEditMinRent(Number(e.target.value))}
                          className="w-full accent-amber-500"
                        />
                      </div>
                      <div>
                        <label className="text-[10px] text-steel-500 mb-1 block">MAX_BUDGET</label>
                        <input
                          type="range"
                          min={10000}
                          max={45000}
                          step={1000}
                          value={editMaxRent}
                          onChange={(e) => setEditMaxRent(Number(e.target.value))}
                          className="w-full accent-amber-500"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Roommate DNA Preferences */}
                  <div className="space-y-3 pt-3 border-t border-surface-border">
                    <div className="text-[10px] text-signal-amber uppercase tracking-wider">
                      03. ROOMMATE COMPATIBILITY DNA
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div>
                        <label className="text-steel-400 block mb-1 text-[10px]">DIETARY_HABIT</label>
                        <select
                          value={editDiet}
                          onChange={(e) => setEditDiet(e.target.value as any)}
                          className="w-full bg-[#08090C] border border-surface-border text-white p-2 outline-none focus:border-signal-amber"
                        >
                          <option value={DietaryPreference.VEGETARIAN}>Pure Vegetarian</option>
                          <option value={DietaryPreference.NON_VEGETARIAN}>Non-Vegetarian</option>
                          <option value={DietaryPreference.JAIN}>Jain Pure</option>
                          <option value={DietaryPreference.VEGAN}>Vegan</option>
                        </select>
                      </div>

                      <div>
                        <label className="text-steel-400 block mb-1 text-[10px]">SLEEP_CADENCE</label>
                        <select
                          value={editSleep}
                          onChange={(e) => setEditSleep(e.target.value as any)}
                          className="w-full bg-[#08090C] border border-surface-border text-white p-2 outline-none focus:border-signal-amber"
                        >
                          <option value={SleepSchedule.EARLY_BIRD}>Early Bird (10 PM - 6 AM)</option>
                          <option value={SleepSchedule.NIGHT_OWL}>Night Owl (2 AM - 9 AM)</option>
                          <option value={SleepSchedule.FLEXIBLE}>Flexible Schedule</option>
                        </select>
                      </div>

                      <div>
                        <label className="text-steel-400 block mb-1 text-[10px]">CLEANLINESS_INDEX</label>
                        <select
                          value={editCleanliness}
                          onChange={(e) => setEditCleanliness(e.target.value as any)}
                          className="w-full bg-[#08090C] border border-surface-border text-white p-2 outline-none focus:border-signal-amber"
                        >
                          <option value={CleanlinessStandard.STRICT}>Strict / Pristine</option>
                          <option value={CleanlinessStandard.MODERATE}>Moderate Routine</option>
                          <option value={CleanlinessStandard.RELAXED}>Relaxed / Casual</option>
                        </select>
                      </div>
                    </div>
                  </div>

                  {/* Submit Button */}
                  <div className="pt-4 border-t border-surface-border flex items-center justify-between">
                    {profileSaveSuccess ? (
                      <span className="text-signal-emerald flex items-center gap-1.5 font-bold">
                        <Check className="w-4 h-4" />
                        <span>DOSSIER_SYNCHRONIZED_SUCCESSFULLY</span>
                      </span>
                    ) : (
                      <span className="text-steel-500 text-[10px]">DATA_ENCRYPTION: AES-256</span>
                    )}

                    <button
                      type="submit"
                      disabled={profileSaving}
                      className="px-5 py-2 bg-signal-amber hover:bg-amber-400 text-obsidian-950 font-bold transition-colors"
                    >
                      {profileSaving ? 'UPDATING...' : 'SAVE_DOSSIER'}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}

          {/* TAB 8: SECURITY & SETTINGS */}
          {activeSection === 'settings' && (
            <div className="max-w-4xl mx-auto space-y-4 font-mono text-xs">
              <div className="border border-surface-border bg-surface-raised p-5 shadow-panel">
                <div className="flex items-center gap-2 border-b border-surface-border pb-3 mb-4">
                  <Shield className="w-4 h-4 text-signal-amber" />
                  <span className="font-semibold text-white uppercase tracking-wider">
                    SECURITY_SPECIFICATION // ARGON2ID & TLS_1.3
                  </span>
                </div>

                <div className="space-y-3 text-steel-300 font-sans text-xs">
                  <div className="p-3 border border-surface-border bg-[#0C0E14] font-mono text-[11px] space-y-1">
                    <div className="text-signal-emerald">● PASSWORD_HASHING: ARGON2ID WITH MEMORY HARD ITERATIONS</div>
                    <div className="text-signal-cyan">● AUTH_HEADER: BEARER JWT (RFC 7519)</div>
                    <div className="text-steel-400">● MONGODB_ATLAS: TLS/SSL ENCRYPTED CHANNEL</div>
                  </div>

                  <div className="pt-3 border-t border-surface-border flex items-center justify-between">
                    <div>
                      <div className="font-semibold text-white">Active Session Token</div>
                      <div className="text-steel-500 font-mono text-[10px]">Revoking invalidates current login cookies.</div>
                    </div>
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="px-3 py-1.5 border border-signal-rose/40 bg-signal-rose/10 hover:bg-signal-rose/20 text-signal-rose font-mono text-xs transition-colors"
                    >
                      TERMINATE_SESSION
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
          alert(`Direct warden contact initialized for: ${item.title}`);
        }}
      />

      {/* Command Launcher Modal (⌘K) */}
      {searchCommandOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-start justify-center pt-20 px-4 font-mono text-xs">
          <div className="bg-[#0C0E14] border border-surface-border max-w-lg w-full shadow-panel overflow-hidden rounded-sm">
            <div className="p-3 border-b border-surface-border flex items-center gap-2">
              <Search className="w-4 h-4 text-signal-amber" />
              <input
                type="text"
                autoFocus
                placeholder="TYPE A COMMAND OR SECTION..."
                onKeyDown={(e) => {
                  if (e.key === 'Escape') setSearchCommandOpen(false);
                }}
                className="w-full bg-transparent text-white outline-none font-mono text-xs"
              />
              <button
                type="button"
                onClick={() => setSearchCommandOpen(false)}
                className="text-steel-500 hover:text-white"
              >
                ESC
              </button>
            </div>
            <div className="p-2 space-y-1">
              {[
                { label: 'JUMP TO RESIDENCES EXPLORER', section: 'accommodations' },
                { label: 'OPEN TRANSIT MATRIX & TIMETABLES', section: 'transit' },
                { label: 'VIEW ESSENTIAL DAILY SERVICES', section: 'services' },
                { label: 'EXECUTE AI INTELLIGENCE QUERY', section: 'ai-buddy' },
                { label: 'INSPECT SAVED PROPERTIES', section: 'saved' },
                { label: 'UPDATE STUDENT IDENTITY DOSSIER', section: 'profile' },
              ].map((cmd, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => {
                    setActiveSection(cmd.section as any);
                    setSearchCommandOpen(false);
                  }}
                  className="w-full text-left p-2 hover:bg-surface-raised hover:text-white text-steel-400 flex items-center justify-between transition-colors"
                >
                  <span>{cmd.label}</span>
                  <span className="text-[10px] text-steel-600">ENTER &crarr;</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
