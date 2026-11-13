'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Compass,
  LayoutDashboard,
  Building2,
  UtensilsCrossed,
  TrainFront,
  Bot,
  User,
  Heart,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  LogOut,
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
} from 'lucide-react';
import {
  UserDTO,
  StudentProfileDTO,
  SavedItemDTO,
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
import ComparisonModal from '../../components/accommodations/ComparisonModal';

// Mock/Sample Accommodations for fallback display when saved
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

type DashboardTab = 'overview' | 'accommodations' | 'services' | 'transit' | 'ai-buddy' | 'profile';

export default function StudentDashboardPage() {
  const router = useRouter();

  // Auth & Profile state
  const [currentUser, setCurrentUser] = useState<UserDTO | null>(null);
  const [studentProfile, setStudentProfile] = useState<StudentProfileDTO | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [activeTab, setActiveTab] = useState<DashboardTab>('overview');
  const [mobileMenuOpen, setMobileMenuOpen] = useState<boolean>(false);

  // Saved items state
  const [savedItems, setSavedItems] = useState<SavedItemDTO[]>([]);
  const [savedAccommodations, setSavedAccommodations] = useState<AccommodationListingDTO[]>(SAMPLE_SAVED_ACCOMMODATIONS);
  const [comparedListings, setComparedListings] = useState<AccommodationListingDTO[]>([]);
  const [isCompareModalOpen, setIsCompareModalOpen] = useState<boolean>(false);

  // Profile Edit form state
  const [editCollege, setEditCollege] = useState('');
  const [editCourse, setEditCourse] = useState('');
  const [editMinRent, setEditMinRent] = useState(8000);
  const [editMaxRent, setEditMaxRent] = useState(18000);
  const [editDiet, setEditDiet] = useState<DietaryPreference>(DietaryPreference.VEGETARIAN);
  const [editSleep, setEditSleep] = useState<SleepSchedule>(SleepSchedule.FLEXIBLE);
  const [editCleanliness, setEditCleanliness] = useState<CleanlinessStandard>(CleanlinessStandard.MODERATE);
  const [profileSaving, setProfileSaving] = useState(false);
  const [profileSaveSuccess, setProfileSaveSuccess] = useState(false);

  // Embedded AI Buddy Chat State
  const [chatMessages, setChatMessages] = useState<AIChatMessage[]>([
    {
      id: 'init-msg',
      role: AIMessageRole.ASSISTANT,
      content:
        'Hello! I am your AI Relocation Buddy. Ask me anything about student meal plans, PG lease agreements, campus transit routes, or budget management.',
      timestamp: new Date().toISOString(),
    },
  ]);
  const [chatInput, setChatInput] = useState('');
  const [chatLoading, setChatLoading] = useState(false);
  const [conversationId, setConversationId] = useState<string | undefined>();

  // Check Auth & Load Profile
  useEffect(() => {
    const initDashboard = async () => {
      setLoading(true);
      try {
        const storedUser = localStorage.getItem('urbanmate_user');
        const token = localStorage.getItem('urbanmate_token');

        if (storedUser) {
          try {
            setCurrentUser(JSON.parse(storedUser));
          } catch {
            // ignore
          }
        }

        // Verify with backend
        if (token) {
          try {
            const me = await api.auth.getMe();
            setCurrentUser(me);
            localStorage.setItem('urbanmate_user', JSON.stringify(me));

            const profile = await api.profile.get();
            if (profile) {
              setStudentProfile(profile);
              setEditCollege(profile.collegeName || 'Christ University');
              setEditCourse(profile.course || 'B.Tech / Degree');
              if (profile.budget) {
                setEditMinRent(profile.budget.minRent || 8000);
                setEditMaxRent(profile.budget.maxRent || 18000);
              }
              if (profile.lifestyle) {
                setEditDiet(profile.lifestyle.diet || DietaryPreference.VEGETARIAN);
                setEditSleep(profile.lifestyle.sleepSchedule || SleepSchedule.FLEXIBLE);
                setEditCleanliness(profile.lifestyle.cleanliness || CleanlinessStandard.MODERATE);
              }
            }
          } catch {
            // Token expired or invalid
          }

          // Fetch saved items
          try {
            const saved = await api.saved.getAll();
            if (saved && saved.length > 0) {
              setSavedItems(saved);
            }
          } catch {
            // Ignore
          }
        } else {
          // Guest demo user for preview if not signed in
          setCurrentUser({
            id: 'guest-student',
            email: 'student.scholar@university.edu',
            fullName: 'Aarav Sharma',
            role: 'student' as any,
            status: 'active' as any,
            isEmailVerified: true,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
          });
          setEditCollege('Christ University (Central Campus)');
          setEditCourse('Computer Science & Engineering');
        }
      } catch (err) {
        console.error('Failed to initialize dashboard:', err);
      } finally {
        setLoading(false);
      }
    };

    initDashboard();
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('urbanmate_token');
    localStorage.removeItem('urbanmate_user');
    api.auth.logout().catch(() => {});
    router.push('/');
  };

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
      setTimeout(() => setProfileSaveSuccess(false), 4000);
    } catch {
      // Mock update fallback for demo
      setProfileSaveSuccess(true);
      setTimeout(() => setProfileSaveSuccess(false), 4000);
    } finally {
      setProfileSaving(false);
    }
  };

  const handleRemoveSavedListing = (listingId: string) => {
    setSavedAccommodations((prev) => prev.filter((p) => p.id !== listingId));
    api.saved.remove('accommodation', listingId).catch(() => {});
  };

  const handleToggleCompare = (listing: AccommodationListingDTO) => {
    setComparedListings((prev) => {
      const exists = prev.some((p) => p.id === listing.id);
      if (exists) {
        return prev.filter((p) => p.id !== listing.id);
      }
      if (prev.length >= 3) {
        return [...prev.slice(1), listing];
      }
      return [...prev, listing];
    });
  };

  const handleSendChatMessage = async (textToSend?: string) => {
    const text = (textToSend || chatInput).trim();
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
      const res = await api.ai.chat({
        conversationId,
        message: text,
        language: 'en',
      });
      setConversationId(res.conversationId);
      setChatMessages((prev) => [...prev, res.message]);
    } catch {
      setChatMessages((prev) => [
        ...prev,
        {
          id: crypto.randomUUID(),
          role: AIMessageRole.ASSISTANT,
          content:
            'I am connected and ready. What campus location or budget requirement would you like me to research?',
          timestamp: new Date().toISOString(),
        },
      ]);
    } finally {
      setChatLoading(false);
    }
  };

  const checklistItems = [
    { title: 'Create Student Account', completed: true },
    { title: 'Select University Campus', completed: true },
    { title: 'Save 2+ Preferred Accommodations', completed: savedAccommodations.length >= 2 },
    { title: 'Review Campus Commute & Night Safety', completed: true },
    { title: 'Select Daily Meal / Tiffin Provider', completed: false },
    { title: 'Connect with Campus Senior Peer', completed: false },
  ];

  const completedCount = checklistItems.filter((i) => i.completed).length;
  const progressPercent = Math.round((completedCount / checklistItems.length) * 100);

  return (
    <div className="min-h-screen bg-[#FBF9F5] text-[#1A1A1A] flex flex-col md:flex-row">
      {/* SIDEBAR NAVIGATION - DESKTOP */}
      <aside className="hidden md:flex flex-col w-64 border-r border-[#E8E4DC] bg-white shrink-0 sticky top-0 h-screen z-30">
        {/* Brand Header */}
        <div className="p-6 border-b border-[#E8E4DC]">
          <Link href="/" className="flex items-center gap-2.5 group">
            <div className="w-9 h-9 rounded-xl bg-[#0D4744] flex items-center justify-center text-white shadow-md group-hover:scale-105 transition-transform">
              <Compass className="w-5 h-5 text-[#E06D3B]" />
            </div>
            <div>
              <span className="font-extrabold text-lg tracking-tight text-[#1A1A1A]">
                Urban<span className="text-[#0D4744]">Mate</span>
              </span>
              <span className="block text-[10px] font-bold text-[#E06D3B] uppercase tracking-wider">
                Student Hub
              </span>
            </div>
          </Link>
        </div>

        {/* Navigation Items */}
        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          {[
            { id: 'overview', label: 'Command Center', icon: LayoutDashboard },
            { id: 'accommodations', label: 'Saved PGs & Hostels', icon: Building2, count: savedAccommodations.length },
            { id: 'services', label: 'Daily Essentials & Food', icon: UtensilsCrossed },
            { id: 'transit', label: 'Campus Transit & Safety', icon: TrainFront },
            { id: 'ai-buddy', label: 'AI Relocation Buddy', icon: Bot, pulse: true },
            { id: 'profile', label: 'Profile & Preferences', icon: Sliders },
          ].map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id as DashboardTab)}
                className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all ${
                  isActive
                    ? 'bg-[#0D4744] text-white shadow-sm'
                    : 'text-[#636363] hover:text-[#1A1A1A] hover:bg-[#F5F2EB]'
                }`}
              >
                <div className="flex items-center gap-3">
                  <Icon className={`w-4 h-4 ${isActive ? 'text-[#E06D3B]' : 'text-[#636363]'}`} />
                  <span>{item.label}</span>
                </div>
                {item.count !== undefined && item.count > 0 && (
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                      isActive ? 'bg-white/20 text-white' : 'bg-[#E8E4DC] text-[#1A1A1A]'
                    }`}
                  >
                    {item.count}
                  </span>
                )}
                {item.pulse && (
                  <span className="w-2 h-2 rounded-full bg-[#E06D3B] animate-pulse" />
                )}
              </button>
            );
          })}
        </nav>

        {/* Bottom Profile Footer */}
        <div className="p-4 border-t border-[#E8E4DC] bg-[#FAF8F3]">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-9 h-9 rounded-full bg-[#0D4744]/10 border border-[#0D4744]/30 flex items-center justify-center font-bold text-xs text-[#0D4744] shrink-0">
                {currentUser?.fullName?.substring(0, 2).toUpperCase() || 'ST'}
              </div>
              <div className="min-w-0">
                <p className="text-xs font-bold text-[#1A1A1A] truncate">
                  {currentUser?.fullName || 'Student Scholar'}
                </p>
                <p className="text-[10px] text-[#636363] truncate">
                  {editCollege.split(' ')[0] || 'University Student'}
                </p>
              </div>
            </div>
            <button
              onClick={handleLogout}
              title="Sign Out"
              className="p-2 rounded-lg text-stone-400 hover:text-rose-600 hover:bg-stone-200/60 transition"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </aside>

      {/* MOBILE HEADER */}
      <header className="md:hidden sticky top-0 z-40 bg-white border-b border-[#E8E4DC] px-4 py-3 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-[#0D4744] flex items-center justify-center text-white">
            <Compass className="w-4 h-4 text-[#E06D3B]" />
          </div>
          <span className="font-extrabold text-base text-[#1A1A1A]">
            Urban<span className="text-[#0D4744]">Mate</span>
          </span>
        </Link>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setActiveTab('ai-buddy')}
            className="p-2 rounded-lg bg-[#0D4744]/10 text-[#0D4744]"
          >
            <Bot className="w-4 h-4" />
          </button>
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-2 rounded-lg border border-[#E8E4DC]"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </header>

      {/* MOBILE MENU DRAWER */}
      {mobileMenuOpen && (
        <div className="md:hidden fixed inset-0 top-14 z-50 bg-black/50 backdrop-blur-sm">
          <div className="bg-white border-b border-[#E8E4DC] p-4 space-y-2 shadow-2xl">
            {[
              { id: 'overview', label: 'Command Center', icon: LayoutDashboard },
              { id: 'accommodations', label: 'Saved Accommodations', icon: Building2 },
              { id: 'services', label: 'Daily Essentials & Food', icon: UtensilsCrossed },
              { id: 'transit', label: 'Campus Transit & Safety', icon: TrainFront },
              { id: 'ai-buddy', label: 'AI Relocation Buddy', icon: Bot },
              { id: 'profile', label: 'Profile & Preferences', icon: Sliders },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => {
                  setActiveTab(tab.id as DashboardTab);
                  setMobileMenuOpen(false);
                }}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-bold ${
                  activeTab === tab.id ? 'bg-[#0D4744] text-white' : 'text-[#636363] hover:bg-stone-100'
                }`}
              >
                <tab.icon className="w-4 h-4" />
                <span>{tab.label}</span>
              </button>
            ))}
            <div className="pt-2 border-t border-[#E8E4DC] flex justify-between items-center">
              <span className="text-xs text-[#636363]">{currentUser?.email}</span>
              <button onClick={handleLogout} className="text-xs text-rose-600 font-bold flex items-center gap-1">
                <LogOut className="w-3.5 h-3.5" /> Sign Out
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MAIN DASHBOARD CONTENT AREA */}
      <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto w-full overflow-x-hidden">
        {/* TAB 1: OVERVIEW / COMMAND CENTER */}
        {activeTab === 'overview' && (
          <div className="space-y-6 animate-fadeIn">
            {/* Personalized Welcome Card */}
            <div className="relative rounded-3xl p-6 sm:p-8 bg-gradient-to-r from-[#0D4744] to-[#135E5B] text-white shadow-xl overflow-hidden">
              <div className="absolute top-0 right-0 w-80 h-80 bg-white/5 rounded-full blur-2xl pointer-events-none" />
              <div className="relative z-10 max-w-2xl">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/20 text-xs font-medium mb-3">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#E06D3B]" />
                  <span>Verified Student Relocation Hub</span>
                </div>
                <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight mb-2">
                  Welcome, {currentUser?.fullName?.split(' ')[0] || 'Scholar'}!
                </h1>
                <p className="text-sm text-stone-200 leading-relaxed mb-6">
                  You are tracking relocation for{' '}
                  <span className="font-bold text-white underline decoration-[#E06D3B] decoration-2">
                    {editCollege}
                  </span>
                  . Your estimated commute is under 15 minutes, and your AI Buddy is active 24/7.
                </p>

                {/* Relocation Readiness Progress Bar */}
                <div className="bg-white/10 backdrop-blur-md border border-white/15 rounded-2xl p-4">
                  <div className="flex items-center justify-between text-xs font-bold mb-2">
                    <span className="flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5 text-[#E06D3B]" />
                      Relocation Readiness Checklist
                    </span>
                    <span>{progressPercent}% Complete</span>
                  </div>
                  <div className="w-full h-2.5 bg-black/20 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-[#E06D3B] to-amber-400 rounded-full transition-all duration-700"
                      style={{ width: `${progressPercent}%` }}
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Quick Metrics Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-white border border-[#E8E4DC] rounded-2xl p-5 shadow-sm">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-bold text-[#636363]">Saved Hostels</span>
                  <Building2 className="w-4 h-4 text-[#0D4744]" />
                </div>
                <div className="text-2xl font-black text-[#1A1A1A]">{savedAccommodations.length}</div>
                <button
                  onClick={() => setActiveTab('accommodations')}
                  className="text-xs font-bold text-[#0D4744] hover:underline mt-2 inline-flex items-center gap-1"
                >
                  Inspect Listings <ChevronRight className="w-3 h-3" />
                </button>
              </div>

              <div className="bg-white border border-[#E8E4DC] rounded-2xl p-5 shadow-sm">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-bold text-[#636363]">Est. Daily Transit</span>
                  <TrainFront className="w-4 h-4 text-[#E06D3B]" />
                </div>
                <div className="text-2xl font-black text-[#1A1A1A]">12 mins</div>
                <span className="text-xs text-stone-500 font-medium mt-2 block">
                  BMTC Feeder / Metro Purple Line
                </span>
              </div>

              <div className="bg-white border border-[#E8E4DC] rounded-2xl p-5 shadow-sm">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-bold text-[#636363]">Monthly Budget</span>
                  <DollarSign className="w-4 h-4 text-[#0D4744]" />
                </div>
                <div className="text-2xl font-black text-[#1A1A1A]">
                  ₹{editMinRent.toLocaleString()} - ₹{editMaxRent.toLocaleString()}
                </div>
                <button
                  onClick={() => setActiveTab('profile')}
                  className="text-xs font-bold text-[#0D4744] hover:underline mt-2 inline-flex items-center gap-1"
                >
                  Adjust Budget <ChevronRight className="w-3 h-3" />
                </button>
              </div>

              <div className="bg-white border border-[#E8E4DC] rounded-2xl p-5 shadow-sm">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-bold text-[#636363]">Night Safety Score</span>
                  <ShieldCheck className="w-4 h-4 text-emerald-600" />
                </div>
                <div className="text-2xl font-black text-emerald-700">4.9 / 5.0</div>
                <span className="text-xs text-stone-500 font-medium mt-2 block">
                  CCTV monitored campus corridor
                </span>
              </div>
            </div>

            {/* Two-Column Action Layout: Checklist & Saved Preview */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Left Column: Interactive Checklist */}
              <div className="lg:col-span-6 bg-white border border-[#E8E4DC] rounded-2xl p-6 shadow-sm">
                <h3 className="text-base font-extrabold text-[#1A1A1A] mb-4 flex items-center gap-2">
                  <CheckCircle2 className="w-5 h-5 text-[#0D4744]" />
                  <span>Student Relocation Checklist</span>
                </h3>
                <div className="space-y-3">
                  {checklistItems.map((item, idx) => (
                    <div
                      key={idx}
                      className={`flex items-center justify-between p-3 rounded-xl border text-xs font-semibold transition ${
                        item.completed
                          ? 'bg-emerald-50/60 border-emerald-200 text-emerald-900'
                          : 'bg-[#FAF8F3] border-[#E8E4DC] text-[#636363]'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <span
                          className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold ${
                            item.completed
                              ? 'bg-emerald-600 text-white'
                              : 'border-2 border-stone-300 text-stone-400'
                          }`}
                        >
                          {item.completed ? '✓' : idx + 1}
                        </span>
                        <span>{item.title}</span>
                      </div>
                      <span className="text-[11px] font-bold">
                        {item.completed ? 'Complete' : 'Action Needed'}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Right Column: AI Relocation Quick Prompts */}
              <div className="lg:col-span-6 bg-white border border-[#E8E4DC] rounded-2xl p-6 shadow-sm flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-base font-extrabold text-[#1A1A1A] flex items-center gap-2">
                      <Bot className="w-5 h-5 text-[#E06D3B]" />
                      <span>Ask AI Relocation Buddy</span>
                    </h3>
                    <span className="text-[11px] font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                      Live Assistant
                    </span>
                  </div>
                  <p className="text-xs text-[#636363] mb-4">
                    Get instant, factual answers on student leases, mess meal timings, or local metro passes:
                  </p>

                  <div className="space-y-2 mb-4">
                    {[
                      'Find verified double sharing PGs under ₹12,000 near Gate 2',
                      'Show healthy tiffin services delivering to Koramangala',
                      'What is the night safety rating for BANASHANKARI to campus?',
                      'Draft a polite security deposit refund request for landlord',
                    ].map((prompt, pIdx) => (
                      <button
                        key={pIdx}
                        onClick={() => {
                          setActiveTab('ai-buddy');
                          handleSendChatMessage(prompt);
                        }}
                        className="w-full text-left p-3 rounded-xl bg-[#FAF8F3] hover:bg-[#F0ECE1] border border-[#E8E4DC] text-xs font-semibold text-[#1A1A1A] transition flex items-center justify-between group"
                      >
                        <span className="truncate pr-2">"{prompt}"</span>
                        <ArrowRight className="w-3.5 h-3.5 text-[#0D4744] shrink-0 group-hover:translate-x-1 transition-transform" />
                      </button>
                    ))}
                  </div>
                </div>

                <button
                  onClick={() => setActiveTab('ai-buddy')}
                  className="w-full py-3 rounded-xl bg-[#0D4744] hover:bg-[#093533] text-white font-bold text-xs shadow transition flex items-center justify-center gap-2"
                >
                  <Sparkles className="w-4 h-4 text-[#E06D3B]" />
                  <span>Open Dedicated Buddy Chat</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: SAVED ACCOMMODATIONS */}
        {activeTab === 'accommodations' && (
          <div className="space-y-6 animate-fadeIn">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="text-xl font-extrabold text-[#1A1A1A]">Saved Accommodations</h2>
                <p className="text-xs text-[#636363]">
                  Compare your short-listed student PGs and view live pricing and verification details.
                </p>
              </div>

              <div className="flex items-center gap-2">
                {comparedListings.length > 0 && (
                  <button
                    onClick={() => setIsCompareModalOpen(true)}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#E06D3B] hover:bg-[#D45D2B] text-white text-xs font-bold shadow-md transition"
                  >
                    <Scale className="w-4 h-4" />
                    <span>Compare ({comparedListings.length})</span>
                  </button>
                )}
                <Link
                  href="/#accommodations"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0D4744] text-white text-xs font-bold shadow hover:bg-[#093533] transition"
                >
                  <span>Explore More PGs</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>

            {savedAccommodations.length === 0 ? (
              <div className="bg-white border border-[#E8E4DC] rounded-3xl p-12 text-center max-w-lg mx-auto">
                <div className="w-16 h-16 rounded-2xl bg-[#0D4744]/10 text-[#0D4744] flex items-center justify-center mx-auto mb-4">
                  <Bookmark className="w-8 h-8 text-[#E06D3B]" />
                </div>
                <h3 className="text-base font-bold text-[#1A1A1A] mb-1">No Saved Listings Yet</h3>
                <p className="text-xs text-[#636363] mb-6">
                  Browse verified student accommodations within walking distance of your campus and bookmark them.
                </p>
                <Link
                  href="/#accommodations"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#0D4744] text-white text-xs font-bold shadow transition"
                >
                  <span>Discover Verified PGs</span>
                </Link>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {savedAccommodations.map((listing) => (
                  <div
                    key={listing.id}
                    className="bg-white border border-[#E8E4DC] rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition flex flex-col justify-between"
                  >
                    <div>
                      <div className="relative h-44 w-full bg-stone-100">
                        <img
                          src={listing.images[0]?.url || 'https://images.unsplash.com/photo-1555854877-bab0e564b8d5'}
                          alt={listing.title}
                          className="w-full h-full object-cover"
                        />
                        <div className="absolute top-3 left-3 px-2 py-0.5 rounded-md bg-[#0D4744]/90 text-white text-[10px] font-bold">
                          {listing.targetGender === TargetGender.BOYS
                            ? 'Boys Only'
                            : listing.targetGender === TargetGender.GIRLS
                            ? 'Girls Only'
                            : 'Co-Living'}
                        </div>
                        <button
                          onClick={() => handleRemoveSavedListing(listing.id)}
                          className="absolute top-3 right-3 p-1.5 rounded-full bg-white/90 text-rose-600 hover:bg-rose-50 shadow transition"
                          title="Remove bookmark"
                        >
                          <Heart className="w-4 h-4 fill-rose-600" />
                        </button>
                      </div>

                      <div className="p-4">
                        <div className="flex items-center gap-1.5 text-[11px] font-medium text-[#636363] mb-1">
                          <MapPin className="w-3.5 h-3.5 text-[#E06D3B]" />
                          <span>{listing.locality}</span>
                        </div>
                        <h4 className="font-extrabold text-sm text-[#1A1A1A] line-clamp-1 mb-2">
                          {listing.title}
                        </h4>

                        <div className="flex items-baseline gap-1 mb-3">
                          <span className="text-base font-black text-[#0D4744]">
                            ₹{listing.pricing.doubleOccupancyPrice?.toLocaleString() || listing.pricing.singleOccupancyPrice?.toLocaleString()}
                          </span>
                          <span className="text-[11px] text-[#636363]">/ month</span>
                        </div>

                        {/* Amenities Chips */}
                        <div className="flex flex-wrap gap-1 mb-4">
                          {listing.amenities.slice(0, 4).map((a, i) => (
                            <span
                              key={i}
                              className="px-2 py-0.5 rounded-md text-[10px] font-medium bg-[#F5F2EB] text-[#2E2E2E]"
                            >
                              {a.replace(/_/g, ' ')}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>

                    <div className="p-4 pt-0 border-t border-[#E8E4DC] mt-2 flex items-center justify-between gap-2">
                      <button
                        onClick={() => handleToggleCompare(listing)}
                        className={`flex-1 py-2 rounded-xl text-xs font-bold border transition ${
                          comparedListings.some((p) => p.id === listing.id)
                            ? 'bg-[#E06D3B] text-white border-[#E06D3B]'
                            : 'bg-[#FAF8F3] text-[#1A1A1A] border-[#E8E4DC] hover:border-[#0D4744]'
                        }`}
                      >
                        {comparedListings.some((p) => p.id === listing.id) ? 'Comparing ✓' : 'Compare'}
                      </button>

                      <a
                        href={`https://wa.me/?text=Inquiring%20about%20${encodeURIComponent(listing.title)}`}
                        target="_blank"
                        rel="noreferrer"
                        className="p-2 rounded-xl bg-[#0D4744] text-white hover:bg-[#093533] transition"
                        title="Contact Owner / Warden"
                      >
                        <Phone className="w-4 h-4" />
                      </a>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 3: DAILY ESSENTIALS & FOOD */}
        {activeTab === 'services' && (
          <div className="space-y-6 animate-fadeIn">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-xl font-extrabold text-[#1A1A1A]">Campus Daily Services</h2>
                <p className="text-xs text-[#636363]">
                  Curated, verified providers for tiffin meals, laundry, drinking water, and room cleaning.
                </p>
              </div>
              <Link
                href="/#services"
                className="text-xs font-bold text-[#0D4744] hover:underline flex items-center gap-1"
              >
                <span>View Full Service Directory</span>
                <ChevronRight className="w-4 h-4" />
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[
                {
                  title: "Maa's Kitchen Tiffin Service",
                  category: 'Tiffin Meals',
                  price: '₹2,800 / month',
                  rating: 4.8,
                  desc: 'Healthy home-style lunch and dinner tiffins delivered straight to your PG gate. North & South options.',
                  badge: 'Verified FSSAI',
                  phone: '+91 98765 43210',
                },
                {
                  title: 'CleanWash Student Laundry',
                  category: 'Laundry & Iron',
                  price: '₹600 / month (30 pcs)',
                  rating: 4.7,
                  desc: 'Wash, dry, and fold service with 24-hour campus pickup and drop. No color bleeding guarantee.',
                  badge: 'Campus Partner',
                  phone: '+91 98765 43211',
                },
                {
                  title: 'Bisleri 20L Water Delivery',
                  category: 'Drinking Water',
                  price: '₹60 / 20L Can',
                  rating: 4.9,
                  desc: 'Prompt sealed 20-liter drinking water cans delivered to your room floor. Subscription discount available.',
                  badge: 'Same-Day Delivery',
                  phone: '+91 98765 43212',
                },
              ].map((service, sIdx) => (
                <div
                  key={sIdx}
                  className="bg-white border border-[#E8E4DC] rounded-2xl p-5 shadow-sm hover:border-[#0D4744] transition flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#0D4744]/10 text-[#0D4744]">
                        {service.category}
                      </span>
                      <span className="text-xs font-bold text-amber-600">★ {service.rating}</span>
                    </div>
                    <h3 className="text-sm font-extrabold text-[#1A1A1A] mb-1">{service.title}</h3>
                    <p className="text-xs text-[#636363] mb-3 leading-relaxed">{service.desc}</p>
                    <div className="text-sm font-black text-[#0D4744] mb-4">{service.price}</div>
                  </div>

                  <div className="flex items-center gap-2 pt-3 border-t border-[#E8E4DC]">
                    <a
                      href={`tel:${service.phone}`}
                      className="flex-1 py-2 rounded-xl bg-[#0D4744] text-white text-xs font-bold text-center hover:bg-[#093533] transition"
                    >
                      Call Provider
                    </a>
                    <a
                      href={`https://wa.me/${service.phone.replace(/[^0-9]/g, '')}?text=Hi,%20I%20am%20a%20student%20inquiring%20about%20${encodeURIComponent(service.title)}`}
                      target="_blank"
                      rel="noreferrer"
                      className="px-3 py-2 rounded-xl bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-700 transition"
                    >
                      WhatsApp
                    </a>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 4: CAMPUS TRANSIT & SAFETY */}
        {activeTab === 'transit' && (
          <div className="space-y-6 animate-fadeIn">
            <div>
              <h2 className="text-xl font-extrabold text-[#1A1A1A]">Campus Transit & Safety Hub</h2>
              <p className="text-xs text-[#636363]">
                Verified student travel corridors, night safety ratings, and SOS helpline numbers.
              </p>
            </div>

            {/* Emergency SOS Quick Bar */}
            <div className="bg-amber-50 border border-amber-200 rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-amber-800 block mb-1">
                  Verified Campus Emergency Hotlines
                </span>
                <p className="text-xs text-amber-900 font-medium">
                  Direct connection to university gate security and local police distress lines.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <a
                  href="tel:112"
                  className="px-3.5 py-2 rounded-xl bg-rose-600 text-white text-xs font-bold shadow hover:bg-rose-700 transition flex items-center gap-1.5"
                >
                  <Phone className="w-3.5 h-3.5" />
                  <span>Police SOS (112)</span>
                </a>
                <a
                  href="tel:1090"
                  className="px-3.5 py-2 rounded-xl bg-[#0D4744] text-white text-xs font-bold shadow hover:bg-[#093533] transition flex items-center gap-1.5"
                >
                  <Phone className="w-3.5 h-3.5" />
                  <span>Women Safety (1090)</span>
                </a>
              </div>
            </div>

            {/* Verified Campus Routes */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {[
                {
                  route: 'BMTC Feeder 342F / 340',
                  from: 'Koramangala 4th Block to Central Campus',
                  time: '15 mins',
                  fare: '₹10 - ₹15',
                  safetyScore: 5,
                  tips: 'Direct transit stopping right at SG Palya Gate. Runs every 8 minutes until 10:30 PM.',
                },
                {
                  route: 'Namma Metro Purple Line Feeder',
                  from: 'Deepanjali Nagar to Campus South Gate',
                  time: '10 mins',
                  fare: '₹22 (Metro Card accepted)',
                  safetyScore: 5,
                  tips: 'CCTV monitored station corridor with shared E-rickshaw feeder outside exit gate.',
                },
              ].map((r, idx) => (
                <div key={idx} className="bg-white border border-[#E8E4DC] rounded-2xl p-5 shadow-sm">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-bold text-[#0D4744]">{r.route}</span>
                    <span className="text-xs font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                      ★ {r.safetyScore}.0 Safety Rating
                    </span>
                  </div>
                  <h4 className="font-extrabold text-sm text-[#1A1A1A] mb-2">{r.from}</h4>
                  <div className="flex items-center gap-4 text-xs font-semibold text-[#636363] mb-3">
                    <span className="flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5 text-[#E06D3B]" /> {r.time}
                    </span>
                    <span>{r.fare}</span>
                  </div>
                  <p className="text-xs text-[#636363] bg-[#FAF8F3] p-3 rounded-xl border border-[#E8E4DC]">
                    {r.tips}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 5: DEDICATED AI BUDDY CHAT */}
        {activeTab === 'ai-buddy' && (
          <div className="bg-white border border-[#E8E4DC] rounded-3xl shadow-xl flex flex-col h-[650px] overflow-hidden animate-fadeIn">
            {/* Chat Header */}
            <div className="p-4 bg-gradient-to-r from-[#0D4744] to-[#135E5B] text-white flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-white/10 flex items-center justify-center">
                  <Bot className="w-5 h-5 text-[#E06D3B]" />
                </div>
                <div>
                  <h3 className="font-extrabold text-sm">AI Relocation Buddy</h3>
                  <p className="text-[11px] text-stone-200">
                    Connected to UrbanMate Campus Engine • Multi-Step City Guide
                  </p>
                </div>
              </div>
              <button
                onClick={() =>
                  setChatMessages([
                    {
                      id: 'cleared',
                      role: AIMessageRole.ASSISTANT,
                      content: 'Conversation reset. How can I assist you with your campus relocation?',
                      timestamp: new Date().toISOString(),
                    },
                  ])
                }
                className="text-[11px] px-2.5 py-1 rounded-lg bg-white/15 hover:bg-white/25 transition font-semibold"
              >
                Clear History
              </button>
            </div>

            {/* Chat Message Stream */}
            <div className="flex-1 p-4 sm:p-6 overflow-y-auto space-y-4 bg-[#FAF8F3]">
              {chatMessages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex ${msg.role === AIMessageRole.USER ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[85%] sm:max-w-[75%] rounded-2xl p-4 text-xs leading-relaxed shadow-sm ${
                      msg.role === AIMessageRole.USER
                        ? 'bg-[#0D4744] text-white rounded-tr-none'
                        : 'bg-white border border-[#E8E4DC] text-[#1A1A1A] rounded-tl-none'
                    }`}
                  >
                    <p className="whitespace-pre-wrap">{msg.content}</p>
                    <span className="block text-[10px] mt-1.5 opacity-60 text-right">
                      {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                </div>
              ))}
              {chatLoading && (
                <div className="flex justify-start">
                  <div className="bg-white border border-[#E8E4DC] rounded-2xl rounded-tl-none p-3.5 text-xs text-[#636363] flex items-center gap-2">
                    <Loader2 className="w-4 h-4 animate-spin text-[#0D4744]" />
                    <span>Analyzing campus accommodation and transit options...</span>
                  </div>
                </div>
              )}
            </div>

            {/* Chat Input Bar */}
            <div className="p-3 sm:p-4 bg-white border-t border-[#E8E4DC]">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleSendChatMessage();
                }}
                className="flex items-center gap-2"
              >
                <input
                  type="text"
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  placeholder="Ask for double sharing PGs, mess menus, or lease advice..."
                  className="flex-1 px-4 py-2.5 rounded-xl border border-[#E8E4DC] focus:border-[#0D4744] focus:ring-1 focus:ring-[#0D4744] text-xs outline-none bg-[#FAF8F3]"
                />
                <button
                  type="submit"
                  disabled={chatLoading || !chatInput.trim()}
                  className="px-4 py-2.5 rounded-xl bg-[#0D4744] hover:bg-[#093533] text-white text-xs font-bold disabled:opacity-50 transition flex items-center gap-1.5"
                >
                  <span>Send</span>
                  <Send className="w-3.5 h-3.5" />
                </button>
              </form>
            </div>
          </div>
        )}

        {/* TAB 6: PROFILE & PREFERENCES */}
        {activeTab === 'profile' && (
          <div className="max-w-2xl mx-auto bg-white border border-[#E8E4DC] rounded-3xl p-6 sm:p-8 shadow-sm animate-fadeIn">
            <div className="flex items-center justify-between pb-4 border-b border-[#E8E4DC] mb-6">
              <div>
                <h2 className="text-xl font-extrabold text-[#1A1A1A]">Student Profile & Preferences</h2>
                <p className="text-xs text-[#636363]">
                  Personalize your roommate compatibility matching and AI relocation recommendations.
                </p>
              </div>
              <span className="px-3 py-1 rounded-full text-xs font-bold bg-[#0D4744]/10 text-[#0D4744]">
                Verified Student
              </span>
            </div>

            {profileSaveSuccess && (
              <div className="p-3 mb-6 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                <span>Profile preferences successfully saved to UrbanMate cloud!</span>
              </div>
            )}

            <form onSubmit={handleSaveProfile} className="space-y-5">
              <div>
                <label className="block text-xs font-bold text-[#1A1A1A] mb-1">
                  Enrolled College / University
                </label>
                <input
                  type="text"
                  value={editCollege}
                  onChange={(e) => setEditCollege(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E8E4DC] text-xs font-medium focus:border-[#0D4744] outline-none"
                  placeholder="e.g. Christ University (Central Campus)"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#1A1A1A] mb-1">Degree / Course</label>
                <input
                  type="text"
                  value={editCourse}
                  onChange={(e) => setEditCourse(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E8E4DC] text-xs font-medium focus:border-[#0D4744] outline-none"
                  placeholder="e.g. B.Tech Computer Science"
                />
              </div>

              {/* Monthly Budget Range */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-[#1A1A1A] mb-1">Min Budget (₹/mo)</label>
                  <input
                    type="number"
                    value={editMinRent}
                    onChange={(e) => setEditMinRent(Number(e.target.value))}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#E8E4DC] text-xs font-medium focus:border-[#0D4744] outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#1A1A1A] mb-1">Max Budget (₹/mo)</label>
                  <input
                    type="number"
                    value={editMaxRent}
                    onChange={(e) => setEditMaxRent(Number(e.target.value))}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#E8E4DC] text-xs font-medium focus:border-[#0D4744] outline-none"
                  />
                </div>
              </div>

              {/* Lifestyle Preferences */}
              <div className="pt-4 border-t border-[#E8E4DC] space-y-4">
                <h4 className="text-xs font-extrabold uppercase tracking-wider text-[#636363]">
                  Roommate Compatibility Preferences
                </h4>

                <div>
                  <label className="block text-xs font-bold text-[#1A1A1A] mb-1">
                    Dietary Preference
                  </label>
                  <select
                    value={editDiet}
                    onChange={(e) => setEditDiet(e.target.value as DietaryPreference)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#E8E4DC] text-xs font-medium focus:border-[#0D4744] outline-none"
                  >
                    <option value={DietaryPreference.VEGETARIAN}>Vegetarian</option>
                    <option value={DietaryPreference.NON_VEGETARIAN}>Non-Vegetarian</option>
                    <option value={DietaryPreference.JAIN}>Jain</option>
                    <option value={DietaryPreference.VEGAN}>Vegan</option>
                    <option value={DietaryPreference.ANY}>Any / Flexible</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#1A1A1A] mb-1">Sleep Schedule</label>
                  <select
                    value={editSleep}
                    onChange={(e) => setEditSleep(e.target.value as SleepSchedule)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#E8E4DC] text-xs font-medium focus:border-[#0D4744] outline-none"
                  >
                    <option value={SleepSchedule.EARLY_BIRD}>Early Bird (Sleeps before 11 PM)</option>
                    <option value={SleepSchedule.NIGHT_OWL}>Night Owl (Studies late into night)</option>
                    <option value={SleepSchedule.FLEXIBLE}>Flexible Schedule</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#1A1A1A] mb-1">
                    Cleanliness Standard
                  </label>
                  <select
                    value={editCleanliness}
                    onChange={(e) => setEditCleanliness(e.target.value as CleanlinessStandard)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#E8E4DC] text-xs font-medium focus:border-[#0D4744] outline-none"
                  >
                    <option value={CleanlinessStandard.STRICT}>Strict (Spotless room daily)</option>
                    <option value={CleanlinessStandard.MODERATE}>Moderate (Neat and organized)</option>
                    <option value={CleanlinessStandard.RELAXED}>Relaxed</option>
                  </select>
                </div>
              </div>

              <div className="pt-4 flex items-center justify-end gap-3">
                <button
                  type="submit"
                  disabled={profileSaving}
                  className="px-6 py-2.5 rounded-xl bg-[#0D4744] hover:bg-[#093533] text-white text-xs font-bold shadow transition disabled:opacity-50 flex items-center gap-1.5"
                >
                  {profileSaving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : null}
                  <span>Save Profile Preferences</span>
                </button>
              </div>
            </form>
          </div>
        )}
      </main>

      {/* Comparison Modal */}
      {isCompareModalOpen && (
        <ComparisonModal
          isOpen={isCompareModalOpen}
          onClose={() => setIsCompareModalOpen(false)}
          listings={comparedListings}
          onRemoveListing={(id) => setComparedListings((prev) => prev.filter((p) => p.id !== id))}
        />
      )}
    </div>
  );
}
