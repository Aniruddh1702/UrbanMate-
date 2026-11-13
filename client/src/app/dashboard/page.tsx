'use client';

import React, { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import dynamic from 'next/dynamic';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Compass,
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
  Layers,
  Eye,
  Check,
  Maximize2,
  Minimize2,
  Navigation,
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
import type { CampusPOI } from '../../components/3d/MiniatureCityCanvas';
import type { AICompanionState } from '../../components/3d/AIBuddyAvatar3D';

// Dynamic import for 3D Miniature City Canvas
const MiniatureCityCanvas = dynamic(
  () => import('../../components/3d/MiniatureCityCanvas'),
  {
    ssr: false,
    loading: () => (
      <div className="w-full h-full min-h-[500px] rounded-3xl bg-[#F5F2EB] flex flex-col items-center justify-center text-xs text-[#636363] gap-3">
        <Loader2 className="w-6 h-6 text-[#0D4744] animate-spin" />
        <span className="font-semibold">Loading Spatial 3D City Deck...</span>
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

// Sample verified accommodations for fallback display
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
  {
    id: 'sample-pg-3',
    ownerId: 'owner-3',
    title: 'Saraswati Girls Residency (Gate 1 Security Corridor)',
    description: 'Gated student accommodation with biometric facial recognition, 24/7 female warden, in-house physician on call, and nutritious hot meals.',
    type: AccommodationType.HOSTEL,
    targetGender: TargetGender.GIRLS,
    cityId: 'city-blr',
    locality: 'Dairy Circle / SG Palya',
    address: '22, Bannerghatta Main Road, Bengaluru',
    location: { type: 'Point', coordinates: [77.6015, 12.9328] },
    pricing: {
      singleOccupancyPrice: 15500,
      doubleOccupancyPrice: 10500,
      tripleOccupancyPrice: 8000,
      securityDeposit: 12000,
      noticePeriodDays: 30,
      electricityChargesExtra: false,
    },
    amenities: [
      Amenity.WIFI,
      Amenity.FOOD_INCLUDED,
      Amenity.LAUNDRY,
      Amenity.WATER_PURIFIER,
      Amenity.CCTV,
      Amenity.BIOMETRIC,
    ],
    images: [
      {
        url: 'https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?auto=format&fit=crop&w=800&q=80',
        isVerified: true,
      },
    ],
    isVerified: true,
    isActive: true,
    averageRating: 4.7,
    reviewCount: 28,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
];

type SpatialMode = 'city-map' | 'residencies' | 'essentials' | 'transit' | 'dossier';

export default function StudentDashboardPage() {
  const router = useRouter();

  // Auth & Profile state
  const [currentUser, setCurrentUser] = useState<UserDTO | null>(null);
  const [studentProfile, setStudentProfile] = useState<StudentProfileDTO | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [spatialMode, setSpatialMode] = useState<SpatialMode>('city-map');
  const [selectedBuildingId, setSelectedBuildingId] = useState<string | null>('poi-cambridge-pg');
  const [selectedPOI, setSelectedPOI] = useState<CampusPOI | null>(null);
  const [isInspectorOpen, setIsInspectorOpen] = useState<boolean>(true);
  const [isAIOpen, setIsAIOpen] = useState<boolean>(false);

  // Saved items & comparison state
  const [savedItems, setSavedItems] = useState<SavedItemDTO[]>([]);
  const [savedAccommodations, setSavedAccommodations] = useState<AccommodationListingDTO[]>(SAMPLE_SAVED_ACCOMMODATIONS);
  const [comparedListings, setComparedListings] = useState<AccommodationListingDTO[]>([]);
  const [isCompareModalOpen, setIsCompareModalOpen] = useState<boolean>(false);

  // Profile Edit form state
  const [editCollege, setEditCollege] = useState('Christ University (Central Campus)');
  const [editCourse, setEditCourse] = useState('B.Tech / Degree Student');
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
        'Hello! I am your AI Relocation Companion. I have mapped your college perimeter. Click any building on the 3D map or ask me about rent contracts, verified wardens, and fair tiffin meal plans.',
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
            // keep stored user if network hiccup
          }

          // Fetch saved items
          try {
            const items = await api.saved.getAll();
            setSavedItems(items);
          } catch {
            // use fallback
          }
        }
      } finally {
        setLoading(false);
      }
    };

    initDashboard();
  }, []);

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
    router.push('/');
  };

  // Handle Profile Save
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
      alert('Unable to save preferences. Please check server connection.');
    } finally {
      setProfileSaving(false);
    }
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
          content: 'I could not connect to the UrbanMate AI backend right now. Please verify port 5001 is running.',
          timestamp: new Date().toISOString(),
        },
      ]);
    } finally {
      setChatLoading(false);
    }
  };

  // Calculate Relocation Readiness score
  const readinessChecklist = useMemo(() => {
    const budgetDone = !!studentProfile?.budget || (editMinRent > 0 && editMaxRent > 0);
    const collegeDone = !!studentProfile?.collegeName || !!editCollege;
    const pgSaved = savedItems.length > 0 || savedAccommodations.length > 0;
    const lifestyleDone = !!studentProfile?.lifestyle || !!editDiet;
    const transitExplored = true;

    return [
      { id: 'college', label: 'College Campus Configured', done: collegeDone },
      { id: 'budget', label: 'Rental Budget Set', done: budgetDone },
      { id: 'lifestyle', label: 'Lifestyle DNA Recorded', done: lifestyleDone },
      { id: 'saved', label: 'Shortlisted Hostels/PGs', done: pgSaved },
      { id: 'transit', label: 'Campus Transit Route Mapped', done: transitExplored },
    ];
  }, [studentProfile, editMinRent, editMaxRent, editCollege, editDiet, savedItems, savedAccommodations]);

  const readinessScore = Math.round(
    (readinessChecklist.filter((c) => c.done).length / readinessChecklist.length) * 100
  );

  const companionState: AICompanionState = chatLoading
    ? 'thinking'
    : chatInput.trim().length > 0
    ? 'listening'
    : 'idle';

  return (
    <div className="min-h-screen bg-[#FBF9F5] text-[#1A1A1A] flex flex-col font-sans select-none overflow-x-hidden">
      {/* TOP ARCHITECTURAL HUD BAR */}
      <header className="sticky top-0 z-40 bg-[#FBF9F5]/90 backdrop-blur-md border-b border-[#E8E4DC] px-4 sm:px-6 py-3">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
          {/* Brand & City Locator */}
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="flex items-center gap-2 group"
            >
              <div className="w-8 h-8 rounded-xl bg-[#0D4744] flex items-center justify-center text-white shadow-sm group-hover:scale-105 transition-transform">
                <Compass className="w-4 h-4 text-[#E06D3B]" />
              </div>
              <span className="font-extrabold text-base tracking-tight text-[#1A1A1A] hidden sm:inline">
                UrbanMate
              </span>
            </Link>

            <div className="h-4 w-px bg-[#E8E4DC] hidden sm:block" />

            {/* Current Campus Pill */}
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#F5F2EB] border border-[#E8E4DC] text-xs font-semibold text-[#1A1A1A]">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span>{editCollege.split('(')[0] || 'Christ University'}</span>
              <span className="text-[10px] text-stone-500 font-normal hidden md:inline">
                • Bengaluru Core
              </span>
            </div>
          </div>

          {/* Relocation Readiness Progress Bar */}
          <div className="hidden lg:flex items-center gap-3 px-4 py-1.5 rounded-full bg-white border border-[#E8E4DC] shadow-xs">
            <div className="flex flex-col">
              <div className="flex items-center justify-between gap-4 text-[11px]">
                <span className="font-bold text-[#1A1A1A]">Relocation Readiness</span>
                <span className="font-extrabold text-[#0D4744]">{readinessScore}%</span>
              </div>
              <div className="w-36 h-1.5 rounded-full bg-[#E8E4DC] overflow-hidden mt-1">
                <div
                  className="h-full bg-gradient-to-r from-[#0D4744] to-[#E06D3B] transition-all duration-500 rounded-full"
                  style={{ width: `${readinessScore}%` }}
                />
              </div>
            </div>
          </div>

          {/* User Dossier & Actions */}
          <div className="flex items-center gap-2">
            <button
              onClick={() => setIsAIOpen(!isAIOpen)}
              className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[#0D4744] hover:bg-[#093533] text-white text-xs font-bold shadow-sm transition active:scale-95"
            >
              <Bot className="w-3.5 h-3.5 text-[#E06D3B] animate-pulse" />
              <span className="hidden sm:inline">AI Companion</span>
            </button>

            {currentUser ? (
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-full bg-[#E06D3B]/10 border border-[#E06D3B]/30 flex items-center justify-center text-[#E06D3B] text-xs font-extrabold">
                  {currentUser.fullName ? currentUser.fullName[0].toUpperCase() : 'S'}
                </div>
                <button
                  onClick={handleLogout}
                  title="Logout"
                  className="p-2 rounded-xl text-stone-400 hover:text-rose-600 hover:bg-rose-50 transition"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <Link
                href="/"
                className="px-3 py-1.5 rounded-xl bg-white border border-[#E8E4DC] hover:border-[#0D4744] text-xs font-bold text-[#1A1A1A] transition"
              >
                Sign In
              </Link>
            )}
          </div>
        </div>
      </header>

      {/* MAIN SPATIAL WORKSPACE */}
      <main className="flex-1 relative flex flex-col overflow-hidden">
        {/* SPATIAL CITY MAP VIEW (Primary Viewport) */}
        {spatialMode === 'city-map' && (
          <div className="relative w-full h-[calc(100vh-140px)] min-h-[580px] overflow-hidden">
            {/* 3D City Centerpiece */}
            <div className="w-full h-full">
              <MiniatureCityCanvas
                selectedBuildingId={selectedBuildingId}
                onSelectBuilding={(poi) => {
                  setSelectedPOI(poi);
                  setSelectedBuildingId(poi.id);
                  setIsInspectorOpen(true);
                }}
                hideOverlayCard={true}
                className="w-full h-full rounded-none border-none shadow-none"
              />
            </div>

            {/* CONTEXTUAL SPATIAL INSPECTOR DRAWER (Glides in when building is clicked) */}
            <AnimatePresence>
              {isInspectorOpen && selectedPOI && (
                <motion.div
                  initial={{ opacity: 0, x: -30, scale: 0.95 }}
                  animate={{ opacity: 1, x: 0, scale: 1 }}
                  exit={{ opacity: 0, x: -30, scale: 0.95 }}
                  transition={{ type: 'spring', damping: 25, stiffness: 220 }}
                  className="absolute top-6 left-6 z-30 w-[90vw] sm:w-[380px] max-h-[82vh] overflow-y-auto bg-white/95 backdrop-blur-xl rounded-3xl border border-[#E8E4DC] shadow-2xl p-5"
                >
                  {/* Inspector Header */}
                  <div className="flex items-start justify-between gap-3 mb-3">
                    <div>
                      <div className="flex items-center gap-2 mb-1.5">
                        <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider bg-[#0D4744]/10 text-[#0D4744] border border-[#0D4744]/20">
                          {selectedPOI.category}
                        </span>
                        <span className="text-xs text-amber-600 font-extrabold flex items-center gap-0.5">
                          ★ {selectedPOI.rating}
                        </span>
                        <span className="text-xs font-bold text-[#E06D3B]">
                          {selectedPOI.priceNote}
                        </span>
                      </div>
                      <h3 className="text-base font-extrabold text-[#1A1A1A] leading-snug">
                        {selectedPOI.name}
                      </h3>
                    </div>
                    <button
                      onClick={() => setIsInspectorOpen(false)}
                      className="p-1 rounded-full text-stone-400 hover:text-stone-700 hover:bg-stone-100 transition"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  {/* Distance & Campus Gateway */}
                  <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-[#FBF9F5] border border-[#E8E4DC] text-xs font-semibold text-[#0D4744] mb-3">
                    <Navigation className="w-3.5 h-3.5 text-[#E06D3B]" />
                    <span>{selectedPOI.distanceToCampus}</span>
                  </div>

                  {/* Description */}
                  <p className="text-xs text-stone-600 leading-relaxed mb-4">
                    {selectedPOI.description}
                  </p>

                  {/* Verified Amenities / Tags */}
                  <div className="mb-4">
                    <span className="block text-[10px] font-bold uppercase tracking-wider text-stone-400 mb-2">
                      Verified Highlights
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {selectedPOI.tags.map((tag, idx) => (
                        <span
                          key={idx}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#F5F2EB] text-[#1A1A1A] text-xs font-medium border border-[#E8E4DC]"
                        >
                          <Check className="w-3 h-3 text-[#0D4744]" />
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="space-y-2 pt-3 border-t border-[#E8E4DC]">
                    <a
                      href={`https://wa.me/919876543210?text=${encodeURIComponent(`Hi, I found ${selectedPOI.name} on UrbanMate. I'd like to check room availability for this college term.`)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#0D4744] hover:bg-[#093533] text-white text-xs font-bold shadow-md transition active:scale-98"
                    >
                      <Phone className="w-3.5 h-3.5 text-[#E06D3B]" />
                      <span>Contact Verified Warden (WhatsApp)</span>
                    </a>

                    <div className="grid grid-cols-2 gap-2">
                      <button
                        onClick={() => {
                          const query = `Tell me about safety, rules, and meals at ${selectedPOI.name}`;
                          handleSendChat(query);
                          setIsAIOpen(true);
                        }}
                        className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-[#F5F2EB] hover:bg-[#E8E4DC] text-[#1A1A1A] text-xs font-bold transition"
                      >
                        <Sparkles className="w-3 h-3 text-[#E06D3B]" />
                        <span>Ask AI Buddy</span>
                      </button>

                      <button
                        onClick={() => {
                          alert(`Added ${selectedPOI.name} to your active wishlist.`);
                        }}
                        className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-white border border-[#E8E4DC] hover:border-[#0D4744] text-[#1A1A1A] text-xs font-bold transition"
                      >
                        <Bookmark className="w-3 h-3 text-[#0D4744]" />
                        <span>Save Listing</span>
                      </button>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* POI QUICK EXPLORATION CAROUSEL (Top Right Floating Carousel) */}
            <div className="absolute top-6 right-6 z-20 hidden md:flex flex-col gap-2 max-w-[280px]">
              <div className="px-3 py-1.5 rounded-xl bg-white/90 backdrop-blur-md border border-[#E8E4DC] shadow-sm text-xs font-bold text-[#1A1A1A] flex items-center justify-between">
                <span>Campus Hotspots</span>
                <span className="text-[10px] text-stone-400 font-normal">Click to Fly</span>
              </div>
              <div className="space-y-1.5 max-h-[300px] overflow-y-auto pr-1">
                {[
                  { id: 'poi-cambridge-pg', name: 'Stanza Cambridge House', tag: 'PG', price: '₹11k' },
                  { id: 'poi-zolo-scholar', name: 'Zolo Scholar Boys', tag: 'Hostel', price: '₹9.5k' },
                  { id: 'poi-saraswati-girls', name: 'Saraswati Girls Residency', tag: 'Hostel', price: '₹10.5k' },
                  { id: 'poi-annapurna-tiffin', name: 'Annapurna Tiffin Kitchen', tag: 'Food', price: '₹3.2k' },
                  { id: 'poi-metro-transit', name: 'South Gate Metro & Bus', tag: 'Transit', price: '₹15' },
                ].map((item) => (
                  <button
                    key={item.id}
                    onClick={() => {
                      setSelectedBuildingId(item.id);
                      setIsInspectorOpen(true);
                    }}
                    className={`w-full text-left p-2 rounded-xl border backdrop-blur-md transition-all flex items-center justify-between ${
                      selectedBuildingId === item.id
                        ? 'bg-[#0D4744] text-white border-[#E06D3B] shadow-md scale-102'
                        : 'bg-white/90 text-[#1A1A1A] border-[#E8E4DC] hover:border-[#0D4744]'
                    }`}
                  >
                    <div>
                      <span className="block text-xs font-bold truncate max-w-[170px]">{item.name}</span>
                      <span className={`text-[10px] font-semibold ${selectedBuildingId === item.id ? 'text-[#E06D3B]' : 'text-stone-500'}`}>
                        {item.tag} • {item.price}
                      </span>
                    </div>
                    <ChevronRight className="w-3.5 h-3.5 opacity-60" />
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* VERIFIED RESIDENCIES DOSSIER */}
        {spatialMode === 'residencies' && (
          <div className="max-w-7xl mx-auto w-full px-4 sm:px-6 py-8 flex-1 overflow-y-auto">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-8">
              <div>
                <h2 className="text-2xl font-extrabold text-[#1A1A1A] tracking-tight">
                  Shortlisted & Verified Residencies
                </h2>
                <p className="text-sm text-stone-600 mt-1">
                  Side-by-side comparison of PGs and student hostels within 15 minutes of your campus gate.
                </p>
              </div>

              <button
                onClick={() => {
                  setComparedListings(savedAccommodations.slice(0, 2));
                  setIsCompareModalOpen(true);
                }}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#0D4744] text-white font-bold text-xs shadow transition active:scale-95"
              >
                <Scale className="w-4 h-4 text-[#E06D3B]" />
                <span>Compare Shortlist (Side-by-Side)</span>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {savedAccommodations.map((acc) => (
                <div
                  key={acc.id}
                  className="rounded-2xl bg-white border border-[#E8E4DC] shadow-sm hover:shadow-lg transition-all overflow-hidden flex flex-col group"
                >
                  <div className="relative h-48 bg-stone-200 overflow-hidden">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={acc.images[0]?.url || 'https://images.unsplash.com/photo-1555854877-bab0e564b8d5?auto=format&fit=crop&w=800&q=80'}
                      alt={acc.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute top-3 left-3 flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/95 text-[11px] font-bold text-[#0D4744] shadow-sm">
                      <ShieldCheck className="w-3.5 h-3.5 text-[#0D4744]" />
                      <span>Physically Audited</span>
                    </div>
                  </div>

                  <div className="p-5 flex-1 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between text-xs font-bold text-[#E06D3B] mb-1">
                        <span>Starting from ₹{acc.pricing.tripleOccupancyPrice?.toLocaleString('en-IN') || acc.pricing.doubleOccupancyPrice?.toLocaleString('en-IN')}/mo</span>
                        <span className="text-amber-600">★ {acc.averageRating}</span>
                      </div>
                      <h3 className="font-extrabold text-sm text-[#1A1A1A] line-clamp-1 mb-2">
                        {acc.title}
                      </h3>
                      <p className="text-xs text-stone-500 line-clamp-2 leading-relaxed mb-4">
                        {acc.description}
                      </p>
                    </div>

                    <div className="pt-3 border-t border-[#E8E4DC] flex items-center justify-between gap-2">
                      <button
                        onClick={() => {
                          setSelectedBuildingId(acc.id === 'sample-pg-1' ? 'poi-cambridge-pg' : 'poi-zolo-scholar');
                          setSpatialMode('city-map');
                        }}
                        className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0D4744] hover:underline"
                      >
                        <Compass className="w-3.5 h-3.5 text-[#E06D3B]" />
                        <span>View on 3D Map</span>
                      </button>

                      <a
                        href={`https://wa.me/919876543210?text=${encodeURIComponent(`Hi, I'm inquiring about ${acc.title} on UrbanMate.`)}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="p-2 rounded-xl bg-[#F5F2EB] text-[#0D4744] hover:bg-[#E8E4DC] transition"
                        title="Chat on WhatsApp"
                      >
                        <Phone className="w-4 h-4" />
                      </a>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* DAILY ESSENTIALS & FOOD GRID */}
        {spatialMode === 'essentials' && (
          <div className="max-w-7xl mx-auto w-full px-4 sm:px-6 py-8 flex-1 overflow-y-auto">
            <div className="mb-8">
              <h2 className="text-2xl font-extrabold text-[#1A1A1A] tracking-tight">
                Daily Essentials & Campus Services
              </h2>
              <p className="text-sm text-stone-600 mt-1">
                Verified tiffin dabba providers, student laundry, and 24/7 pharmacies with direct student discounts.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {[
                {
                  title: 'Annapurna Home Tiffin',
                  category: 'Daily Tiffin Meals',
                  price: '₹3,200/mo',
                  timing: 'Lunch: 12:30 PM • Dinner: 8:00 PM',
                  desc: 'Hygienic 4-compartment hot dabba delivery. Roti, seasonal subzi, dal, rice, and salad.',
                  distance: '150m from Back Gate',
                  phone: '+919876543210',
                },
                {
                  title: 'Campus Express Laundry',
                  category: 'Wash & Fold / Dry Clean',
                  price: '₹79/bag (up to 5kg)',
                  timing: 'Same day return by 7:00 PM',
                  desc: 'Doorstep pickup from hostel security desk. Washed with skin-friendly disinfectant.',
                  distance: 'College Cross Road',
                  phone: '+919876543211',
                },
                {
                  title: 'MedPlus 24/7 Pharmacy',
                  category: 'Emergency Student Care',
                  price: '10% Student Discount with College ID',
                  timing: 'Open 24 Hours • Pharmacist On Duty',
                  desc: 'Immediate fever, digestion, first aid supplies, and ORS delivery to hostel gates.',
                  distance: 'South Gate Circle',
                  phone: '+919876543212',
                },
              ].map((serv, idx) => (
                <div key={idx} className="p-6 rounded-2xl bg-white border border-[#E8E4DC] shadow-sm flex flex-col justify-between">
                  <div>
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider bg-[#0D4744]/10 text-[#0D4744]">
                      {serv.category}
                    </span>
                    <h3 className="text-lg font-extrabold text-[#1A1A1A] mt-2 mb-1">{serv.title}</h3>
                    <span className="text-xs font-bold text-[#E06D3B]">{serv.price}</span>
                    <p className="text-xs text-stone-600 leading-relaxed mt-3 mb-4">{serv.desc}</p>
                    <div className="space-y-1 text-xs text-stone-500 font-medium">
                      <div className="flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5 text-stone-400" />
                        <span>{serv.timing}</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <MapPin className="w-3.5 h-3.5 text-stone-400" />
                        <span>{serv.distance}</span>
                      </div>
                    </div>
                  </div>

                  <div className="pt-4 mt-4 border-t border-[#E8E4DC] flex items-center gap-2">
                    <a
                      href={`tel:${serv.phone}`}
                      className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 rounded-xl bg-[#0D4744] text-white text-xs font-bold transition hover:bg-[#093533]"
                    >
                      <Phone className="w-3.5 h-3.5" />
                      <span>Call Provider</span>
                    </a>
                    <a
                      href={`https://wa.me/${serv.phone.replace('+', '')}?text=${encodeURIComponent(`Hi ${serv.title}, I found your service on UrbanMate.`)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-2 rounded-xl bg-[#F5F2EB] text-[#0D4744] hover:bg-[#E8E4DC] transition"
                    >
                      <Sparkles className="w-4 h-4 text-[#E06D3B]" />
                    </a>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TRANSIT & SAFETY DECK */}
        {spatialMode === 'transit' && (
          <div className="max-w-7xl mx-auto w-full px-4 sm:px-6 py-8 flex-1 overflow-y-auto">
            <div className="mb-8">
              <h2 className="text-2xl font-extrabold text-[#1A1A1A] tracking-tight">
                Campus Transit Lines & Night Safety
              </h2>
              <p className="text-sm text-stone-600 mt-1">
                Verified feeder shuttles, metro schedules, fair-meter auto stands, and 24/7 student SOS dispatch.
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* Transit Routes */}
              <div className="p-6 rounded-3xl bg-white border border-[#E8E4DC] shadow-sm">
                <h3 className="text-base font-extrabold text-[#1A1A1A] mb-4 flex items-center gap-2">
                  <TrainFront className="w-4 h-4 text-[#0D4744]" />
                  <span>Verified Campus Commute Lines</span>
                </h3>

                <div className="space-y-4">
                  {[
                    {
                      route: 'Campus EV Feeder Loop 1',
                      stops: 'Main Hall ⇄ Gate 2 ⇄ Cambridge House ⇄ South Metro',
                      fare: 'Free with Student ID',
                      freq: 'Every 8 minutes (7 AM – 9 PM)',
                    },
                    {
                      route: 'Metro Feeder Line 342F',
                      stops: 'South Gate Station ⇄ Central Railway Station',
                      fare: '₹15 Fixed BMTC Fare',
                      freq: 'Every 15 minutes',
                    },
                    {
                      route: 'Prepaid Student Auto Stand',
                      stops: 'Gate 1 Circle to Koramangala Hub',
                      fare: 'Strict Meter (₹30 base + ₹15/km)',
                      freq: '24/7 Stationed with Traffic Warden',
                    },
                  ].map((r, i) => (
                    <div key={i} className="p-4 rounded-2xl bg-[#FBF9F5] border border-[#E8E4DC]">
                      <div className="flex items-center justify-between text-xs font-bold mb-1">
                        <span className="text-[#0D4744]">{r.route}</span>
                        <span className="text-[#E06D3B]">{r.fare}</span>
                      </div>
                      <p className="text-xs text-stone-700 font-medium mb-1.5">{r.stops}</p>
                      <span className="text-[11px] text-stone-400">{r.freq}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Night Safety & SOS Dispatch */}
              <div className="p-6 rounded-3xl bg-white border border-[#E8E4DC] shadow-sm flex flex-col justify-between">
                <div>
                  <h3 className="text-base font-extrabold text-[#1A1A1A] mb-2 flex items-center gap-2">
                    <ShieldCheck className="w-4 h-4 text-emerald-600" />
                    <span>24/7 Emergency Student SOS Hotlines</span>
                  </h3>
                  <p className="text-xs text-stone-600 mb-6 leading-relaxed">
                    Always travel via well-lit corridors. Below are verified emergency contacts pre-configured for your college jurisdiction.
                  </p>

                  <div className="space-y-3">
                    <a
                      href="tel:112"
                      className="p-4 rounded-2xl bg-rose-50 border border-rose-200 flex items-center justify-between text-rose-700 hover:bg-rose-100 transition"
                    >
                      <div>
                        <span className="block text-sm font-extrabold">National Emergency SOS</span>
                        <span className="text-xs text-rose-600">Police, Ambulance, Fire Dispatch</span>
                      </div>
                      <span className="text-base font-black">112</span>
                    </a>

                    <a
                      href="tel:1090"
                      className="p-4 rounded-2xl bg-amber-50 border border-amber-200 flex items-center justify-between text-amber-800 hover:bg-amber-100 transition"
                    >
                      <div>
                        <span className="block text-sm font-extrabold">State Women Safety Helpline</span>
                        <span className="text-xs text-amber-700">24/7 Dedicated Rapid Response Patrol</span>
                      </div>
                      <span className="text-base font-black">1090</span>
                    </a>

                    <div className="p-4 rounded-2xl bg-[#FBF9F5] border border-[#E8E4DC] flex items-center justify-between text-stone-700">
                      <div>
                        <span className="block text-sm font-bold">Campus Security Control Room</span>
                        <span className="text-xs text-stone-500">Gate 1 Central Monitoring</span>
                      </div>
                      <span className="text-xs font-bold text-[#0D4744]">Ext 204</span>
                    </div>
                  </div>
                </div>

                <div className="pt-4 mt-6 border-t border-[#E8E4DC]">
                  <button
                    onClick={() => {
                      handleSendChat('Give me late night safety guidance for returning to my PG after 9 PM');
                      setIsAIOpen(true);
                    }}
                    className="w-full inline-flex items-center justify-center gap-2 py-3 rounded-xl bg-[#0D4744] text-white text-xs font-bold hover:bg-[#093533] transition"
                  >
                    <Bot className="w-4 h-4 text-[#E06D3B]" />
                    <span>Ask AI Buddy for Safe Night Walking Routes</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* STUDENT DOSSIER & LIFESTYLE DNA */}
        {spatialMode === 'dossier' && (
          <div className="max-w-4xl mx-auto w-full px-4 sm:px-6 py-8 flex-1 overflow-y-auto">
            <div className="p-8 rounded-3xl bg-white border border-[#E8E4DC] shadow-sm">
              <div className="flex items-center justify-between mb-6 pb-4 border-b border-[#E8E4DC]">
                <div>
                  <h2 className="text-xl font-extrabold text-[#1A1A1A]">
                    Student Relocation Dossier
                  </h2>
                  <p className="text-xs text-stone-500 mt-1">
                    Your preferences customize the 3D map recommendations and AI Buddy advice.
                  </p>
                </div>
                {profileSaveSuccess && (
                  <span className="px-3 py-1 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Saved!</span>
                  </span>
                )}
              </div>

              <form onSubmit={handleSaveProfile} className="space-y-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-stone-700 mb-1.5">College Campus</label>
                    <input
                      type="text"
                      value={editCollege}
                      onChange={(e) => setEditCollege(e.target.value)}
                      className="w-full px-4 py-2.5 rounded-xl border border-[#E8E4DC] focus:border-[#0D4744] text-xs font-medium focus:outline-none bg-[#FBF9F5]"
                      placeholder="e.g. Christ University"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-stone-700 mb-1.5">Academic Program / Major</label>
                    <input
                      type="text"
                      value={editCourse}
                      onChange={(e) => setEditCourse(e.target.value)}
                      className="w-full px-4 py-2.5 rounded-xl border border-[#E8E4DC] focus:border-[#0D4744] text-xs font-medium focus:outline-none bg-[#FBF9F5]"
                      placeholder="e.g. B.Tech Computer Science"
                    />
                  </div>
                </div>

                {/* Budget Slider */}
                <div>
                  <div className="flex justify-between items-center text-xs font-bold mb-2">
                    <span className="text-stone-700">Monthly Accommodation Budget</span>
                    <span className="text-[#0D4744]">₹{editMinRent.toLocaleString('en-IN')} – ₹{editMaxRent.toLocaleString('en-IN')} / month</span>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <input
                      type="range"
                      min={5000}
                      max={25000}
                      step={500}
                      value={editMinRent}
                      onChange={(e) => setEditMinRent(Number(e.target.value))}
                      className="w-full accent-[#0D4744]"
                    />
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

                {/* Lifestyle DNA */}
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

                <div className="pt-4 border-t border-[#E8E4DC] flex justify-end">
                  <button
                    type="submit"
                    disabled={profileSaving}
                    className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-[#0D4744] hover:bg-[#093533] text-white text-xs font-bold shadow transition active:scale-98 disabled:opacity-50"
                  >
                    {profileSaving ? (
                      <>
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        <span>Updating Dossier...</span>
                      </>
                    ) : (
                      <>
                        <Check className="w-3.5 h-3.5 text-[#E06D3B]" />
                        <span>Save Relocation Preferences</span>
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* FLOATING TACTILE BOTTOM DOCK (Apple-style Spatial Navigation) */}
        <div className="absolute bottom-5 left-1/2 -translate-x-1/2 z-30">
          <div className="flex items-center gap-1.5 p-1.5 rounded-full bg-white/95 backdrop-blur-xl border border-[#E8E4DC] shadow-2xl">
            {[
              { id: 'city-map', label: '3D Spatial Map', icon: Compass },
              { id: 'residencies', label: 'Hostels & PGs', icon: Building2 },
              { id: 'essentials', label: 'Daily Grid', icon: UtensilsCrossed },
              { id: 'transit', label: 'Transit & SOS', icon: TrainFront },
              { id: 'dossier', label: 'My DNA', icon: User },
            ].map((tab) => {
              const Icon = tab.icon;
              const isActive = spatialMode === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setSpatialMode(tab.id as SpatialMode)}
                  className={`flex items-center gap-2 px-4 py-2 rounded-full text-xs font-bold transition-all ${
                    isActive
                      ? 'bg-[#0D4744] text-white shadow-md scale-105'
                      : 'text-stone-600 hover:text-[#1A1A1A] hover:bg-[#F5F2EB]'
                  }`}
                >
                  <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-[#E06D3B]' : 'text-stone-400'}`} />
                  <span className="hidden sm:inline">{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* FLOATING 3D AI COMPANION FLYOUT */}
        <AnimatePresence>
          {isAIOpen && (
            <motion.div
              initial={{ opacity: 0, y: 30, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 30, scale: 0.95 }}
              transition={{ type: 'spring', damping: 25, stiffness: 240 }}
              className="absolute bottom-20 right-6 z-40 w-[90vw] sm:w-[420px] h-[520px] rounded-3xl bg-white/95 backdrop-blur-2xl border border-[#E8E4DC] shadow-2xl flex flex-col overflow-hidden"
            >
              {/* AI Deck Header */}
              <div className="px-5 py-3 bg-[#0D4744] text-white flex items-center justify-between border-b border-[#135E5B]">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center overflow-hidden">
                    <AIBuddyAvatar3D state={companionState} className="w-10 h-10" />
                  </div>
                  <div>
                    <h4 className="text-xs font-extrabold text-white">Spatial AI Companion</h4>
                    <span className="text-[10px] text-[#A3D9D5] font-medium">Grounded in Campus Knowledge</span>
                  </div>
                </div>

                <button
                  onClick={() => setIsAIOpen(false)}
                  className="p-1 rounded-lg text-white/70 hover:text-white hover:bg-white/10 transition"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Chat Message Stream */}
              <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-[#FBF9F5]">
                {chatMessages.map((msg) => {
                  const isUser = msg.role === AIMessageRole.USER;
                  return (
                    <div
                      key={msg.id}
                      className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}
                    >
                      <div
                        className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-xs leading-relaxed ${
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
                    <span>Analyzing campus spatial grid...</span>
                  </div>
                )}
              </div>

              {/* Quick Prompt Suggestions */}
              <div className="px-3 py-2 bg-white border-t border-[#E8E4DC] flex gap-2 overflow-x-auto whitespace-nowrap">
                {[
                  'PGs near Gate 2 under ₹12k',
                  'North Indian tiffin options',
                  'Night safety tips',
                ].map((prompt, idx) => (
                  <button
                    key={idx}
                    onClick={() => handleSendChat(prompt)}
                    className="px-2.5 py-1 rounded-full bg-[#F5F2EB] hover:bg-[#E8E4DC] text-[10px] font-bold text-stone-700 transition shrink-0"
                  >
                    {prompt}
                  </button>
                ))}
              </div>

              {/* Chat Input */}
              <div className="p-3 bg-white border-t border-[#E8E4DC] flex items-center gap-2">
                <input
                  type="text"
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSendChat()}
                  placeholder="Ask your AI buddy..."
                  className="flex-1 px-3 py-2 rounded-xl border border-[#E8E4DC] focus:border-[#0D4744] focus:outline-none text-xs text-[#1A1A1A] bg-[#FBF9F5]"
                />
                <button
                  onClick={() => handleSendChat()}
                  disabled={!chatInput.trim() || chatLoading}
                  className="p-2 rounded-xl bg-[#0D4744] text-white hover:bg-[#093533] disabled:opacity-40 transition"
                >
                  <Send className="w-3.5 h-3.5" />
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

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
