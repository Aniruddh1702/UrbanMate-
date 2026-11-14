'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { 
  Sparkles, 
  MapPin, 
  Compass, 
  Home, 
  UtensilsCrossed, 
  Navigation2, 
  Bookmark, 
  ArrowRight, 
  ShieldCheck, 
  Calendar, 
  Sun, 
  Clock, 
  MessageCircle, 
  Users, 
  ExternalLink,
  ChevronRight,
  TrendingUp,
  AlertCircle,
  Loader2
} from 'lucide-react';
import { 
  UserDTO, 
  StudentProfileDTO, 
  AccommodationListingDTO, 
  ServiceListingDTO 
} from '@urbanmate/shared';
import { api } from '@/lib/api';

import AppHeader from '@/components/layout/AppHeader';
import AccommodationExplorer from '@/components/accommodations/AccommodationExplorer';
import StudentProfileView from '@/components/profile/StudentProfileView';
import CampusTransitView from '@/components/transit/CampusTransitView';
import LocalServicesView from '@/components/services/LocalServicesView';
import AIBuddyView from '@/components/ai/AIBuddyView';
import SavedCollectionsView from '@/components/saved/SavedCollectionsView';
import LivingCostCalculator from '@/components/dashboard/LivingCostCalculator';
import CampusAstrolabe from '@/components/dashboard/CampusAstrolabe';
import AccommodationCard from '@/components/accommodations/AccommodationCard';

export default function StudentDashboardPage() {
  const router = useRouter();

  // Primary App State
  const [user, setUser] = useState<UserDTO | null>(null);
  const [profile, setProfile] = useState<StudentProfileDTO | null>(null);
  const [activeTab, setActiveTab] = useState<string>('overview');
  const [isLoading, setIsLoading] = useState<boolean>(true);

  // Data Stores
  const [accommodations, setAccommodations] = useState<AccommodationListingDTO[]>([]);
  const [services, setServices] = useState<ServiceListingDTO[]>([]);
  const [savedAccommodationIds, setSavedAccommodationIds] = useState<string[]>([]);
  const [savedServiceIds, setSavedServiceIds] = useState<string[]>([]);

  // Selected Listing for detail view from Overview
  const [inspectedListing, setInspectedListing] = useState<AccommodationListingDTO | null>(null);

  // Load authenticated session & campus data
  useEffect(() => {
    let isMounted = true;

    async function loadDashboardData() {
      try {
        const token = localStorage.getItem('urbanmate_token');
        if (!token) {
          router.replace('/');
          return;
        }

        // Fetch User and Profile
        const [me, prof] = await Promise.allSettled([
          api.auth.getMe(),
          api.profile.get(),
        ]);

        if (!isMounted) return;

        if (me.status === 'fulfilled') {
          setUser(me.value);
        } else {
          // Fallback guest scholar state if offline
          setUser({
            id: 'sch_local_88',
            email: 'student@urbanmate.app',
            fullName: 'Ananya Sharma',
            role: 'student' as any,
            status: 'active' as any,
            isEmailVerified: true,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
          });
        }

        if (prof.status === 'fulfilled') {
          setProfile(prof.value);
        } else {
          setProfile({
            id: 'prof_local_88',
            userId: 'sch_local_88',
            collegeName: 'Christ University, SG Palya',
            course: 'B.Tech Computer Science & Engineering',
            graduationYear: 2026,
            verificationStatus: 'verified' as any,
            budget: { minRent: 8000, maxRent: 16000 },
            lifestyle: {
              diet: 'vegetarian' as any,
              sleepSchedule: 'flexible' as any,
              cleanliness: 'strict' as any,
              smoking: false,
              drinking: false,
            },
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
          });
        }

        // Fetch Accommodations, Services, Saved Items
        const [accRes, srvRes, savedRes] = await Promise.allSettled([
          api.accommodations.search(),
          api.services.search(),
          api.saved.getAll(),
        ]);

        if (!isMounted) return;

        if (accRes.status === 'fulfilled' && accRes.value?.length > 0) {
          setAccommodations(accRes.value);
        } else {
          // High-grade fallback accommodations with real photos
          setAccommodations([
            {
              id: 'acc_1',
              ownerId: 'own_1',
              title: 'Stanza Living Montreal House',
              description: 'Luxury student living 350m from Christ University Gate 2. Daily housekeeping, high-speed WiFi, gym access, biometric security, and 3-time chef-prepared buffet meals.',
              type: 'pg' as any,
              targetGender: 'co_ed' as any,
              cityId: 'bengaluru',
              address: '5th Cross, SG Palya Main Road',
              locality: 'SG Palya, Bengaluru',
              location: { type: 'Point', coordinates: [77.6062, 12.9345] },
              pricing: {
                singleOccupancyPrice: 16500,
                doubleOccupancyPrice: 11000,
                tripleOccupancyPrice: 8500,
                securityDeposit: 15000,
                noticePeriodDays: 30,
                electricityChargesExtra: false,
              },
              amenities: ['wifi', 'ac', 'food_included', 'attached_washroom', 'biometric', 'laundry'] as any,
              images: [
                { url: 'https://images.unsplash.com/photo-1555854877-bab0e564b8d5?auto=format&fit=crop&w=800&q=80', isVerified: true },
                { url: 'https://images.unsplash.com/photo-1595526114035-0d45ed16cfbf?auto=format&fit=crop&w=800&q=80', isVerified: true },
              ],
              isVerified: true,
              averageRating: 4.9,
              reviewCount: 38,
              isActive: true,
              createdAt: new Date().toISOString(),
              updatedAt: new Date().toISOString(),
            },
            {
              id: 'acc_2',
              ownerId: 'own_2',
              title: 'Zolo Amber Premier Boys Stay',
              description: 'Executive boys PG with attached balconies, 100 Mbps fiber internet, study tables, power backup, and hygienic home-style North/South food.',
              type: 'pg' as any,
              targetGender: 'boys' as any,
              cityId: 'bengaluru',
              address: '1st Main, Tavarekere, Koramangala 1st Block',
              locality: 'Tavarekere, Koramangala',
              location: { type: 'Point', coordinates: [77.6145, 12.9288] },
              pricing: {
                singleOccupancyPrice: 14000,
                doubleOccupancyPrice: 9500,
                tripleOccupancyPrice: 7500,
                securityDeposit: 12000,
                noticePeriodDays: 30,
                electricityChargesExtra: false,
              },
              amenities: ['wifi', 'ac', 'food_included', 'attached_washroom', 'cctv', 'power_backup'] as any,
              images: [
                { url: 'https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?auto=format&fit=crop&w=800&q=80', isVerified: true },
              ],
              isVerified: true,
              averageRating: 4.8,
              reviewCount: 24,
              isActive: true,
              createdAt: new Date().toISOString(),
              updatedAt: new Date().toISOString(),
            },
            {
              id: 'acc_3',
              ownerId: 'own_3',
              title: 'Sovereign Haven Girls Hostel',
              description: 'Exclusive, highly secure residence for female scholars. 24/7 female warden on premise, biometric gate curfew at 10 PM, rooftop reading deck, and organic mess.',
              type: 'hostel' as any,
              targetGender: 'girls' as any,
              cityId: 'bengaluru',
              address: 'Opposite Christ Back Gate, SG Palya',
              locality: 'SG Palya, Bengaluru',
              location: { type: 'Point', coordinates: [77.6055, 12.9351] },
              pricing: {
                singleOccupancyPrice: 15500,
                doubleOccupancyPrice: 10500,
                tripleOccupancyPrice: 8000,
                securityDeposit: 15000,
                noticePeriodDays: 30,
                electricityChargesExtra: false,
              },
              amenities: ['wifi', 'food_included', 'attached_washroom', 'biometric', 'cctv', 'room_cleaning'] as any,
              images: [
                { url: 'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?auto=format&fit=crop&w=800&q=80', isVerified: true },
              ],
              isVerified: true,
              averageRating: 4.9,
              reviewCount: 42,
              isActive: true,
              createdAt: new Date().toISOString(),
              updatedAt: new Date().toISOString(),
            },
          ]);
        }

        if (srvRes.status === 'fulfilled' && srvRes.value?.length > 0) {
          setServices(srvRes.value);
        }

        if (savedRes.status === 'fulfilled' && savedRes.value) {
          const accIds = savedRes.value
            .filter((item) => item.itemType === 'accommodation')
            .map((item) => item.itemId);
          const srvIds = savedRes.value
            .filter((item) => item.itemType === 'service')
            .map((item) => item.itemId);
          setSavedAccommodationIds(accIds);
          setSavedServiceIds(srvIds);
        }
      } catch (err) {
        console.error('Dashboard initialization error:', err);
      } finally {
        if (isMounted) setIsLoading(false);
      }
    }

    loadDashboardData();

    return () => {
      isMounted = false;
    };
  }, [router]);

  // Handle Bookmarks Toggle
  const handleToggleSaveAccommodation = async (id: string) => {
    const isCurrentlySaved = savedAccommodationIds.includes(id);
    setSavedAccommodationIds((prev) =>
      isCurrentlySaved ? prev.filter((item) => item !== id) : [...prev, id]
    );

    try {
      if (isCurrentlySaved) {
        await api.saved.remove('accommodation', id);
      } else {
        await api.saved.save('accommodation', id);
      }
    } catch (err) {
      console.warn('Saved sync warning:', err);
    }
  };

  const handleToggleSaveService = async (id: string) => {
    const isCurrentlySaved = savedServiceIds.includes(id);
    setSavedServiceIds((prev) =>
      isCurrentlySaved ? prev.filter((item) => item !== id) : [...prev, id]
    );

    try {
      if (isCurrentlySaved) {
        await api.saved.remove('service', id);
      } else {
        await api.saved.save('service', id);
      }
    } catch (err) {
      console.warn('Saved sync warning:', err);
    }
  };

  const handleLogout = async () => {
    try {
      await api.auth.logout();
    } catch (_) {}
    localStorage.removeItem('urbanmate_token');
    router.replace('/');
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-sand-100 flex flex-col items-center justify-center p-4">
        <div className="editorial-card p-6 bg-white flex items-center gap-3">
          <Loader2 className="w-5 h-5 text-terracotta animate-spin" />
          <span className="font-serif text-sm font-bold text-ink">
            Authenticating Scholar Session...
          </span>
        </div>
      </div>
    );
  }

  const totalSavedCount = savedAccommodationIds.length + savedServiceIds.length;

  return (
    <div className="min-h-screen bg-sand-100 flex flex-col">
      {/* Editorial App Header */}
      <AppHeader
        user={user}
        profile={profile}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        savedCount={totalSavedCount}
        onLogout={handleLogout}
      />

      {/* Main Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* VIEW 1: OVERVIEW (THE GRAND DASHBOARD) */}
        {activeTab === 'overview' && (
          <div className="space-y-8 animate-in fade-in duration-300">
            {/* Editorial Welcome Banner */}
            <div className="editorial-card p-6 sm:p-8 bg-white relative overflow-hidden">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
                <div className="lg:col-span-8 space-y-3">
                  <div className="flex items-center gap-2">
                    <span className="editorial-badge bg-terracotta-50 text-terracotta border border-terracotta-200">
                      <Sparkles className="w-3.5 h-3.5 text-terracotta" /> Student Relocation Society
                    </span>
                    <span className="text-xs text-ink-400">• Autumn Semester Active</span>
                  </div>

                  <h1 className="font-serif text-3xl sm:text-4xl font-bold text-ink leading-tight">
                    Welcome back, {user?.fullName || 'Scholar'}.
                  </h1>

                  <p className="text-xs sm:text-sm text-ink-600 max-w-2xl leading-relaxed">
                    Your relocation hub is synchronized with <span className="font-semibold text-ink">{profile?.collegeName || 'Christ University, SG Palya'}</span>. 
                    Explore verified accommodations, simulate monthly living budgets, and access trusted student services.
                  </p>

                  <div className="flex flex-wrap items-center gap-3 pt-2">
                    <button
                      onClick={() => setActiveTab('housing')}
                      className="flex items-center gap-2 px-4 py-2 bg-ink text-sand-100 rounded-lg text-xs font-semibold hover:bg-terracotta transition-colors shadow-sm"
                    >
                      <Home className="w-3.5 h-3.5" />
                      <span>Discover Stays</span>
                    </button>

                    <button
                      onClick={() => setActiveTab('transit')}
                      className="flex items-center gap-2 px-4 py-2 bg-sand-100 hover:bg-sand-200 text-ink-700 rounded-lg text-xs font-semibold border border-sand-300 transition-colors"
                    >
                      <Navigation2 className="w-3.5 h-3.5 text-sage" />
                      <span>Campus Transit Matrix</span>
                    </button>

                    <button
                      onClick={() => setActiveTab('ai')}
                      className="flex items-center gap-2 px-4 py-2 bg-sand-100 hover:bg-sand-200 text-ink-700 rounded-lg text-xs font-semibold border border-sand-300 transition-colors"
                    >
                      <Sparkles className="w-3.5 h-3.5 text-amber-600" />
                      <span>Ask AI Butler</span>
                    </button>
                  </div>
                </div>

                {/* Campus Status Pill Box */}
                <div className="lg:col-span-4 p-5 bg-sand-50 rounded-xl border border-sand-200 space-y-3">
                  <div className="flex items-center justify-between text-xs pb-2 border-b border-sand-200">
                    <span className="font-semibold text-ink flex items-center gap-1.5">
                      <Sun className="w-4 h-4 text-amber-500" /> Bengaluru Weather
                    </span>
                    <span className="font-serif font-bold text-ink">24°C Pleasant</span>
                  </div>

                  <div className="space-y-1.5 text-xs">
                    <div className="flex justify-between text-ink-600">
                      <span className="text-ink-400">Campus Readiness:</span>
                      <span className="font-semibold text-sage-700">94% Complete</span>
                    </div>
                    <div className="w-full bg-sand-200 h-2 rounded-full overflow-hidden">
                      <div className="bg-sage h-full w-[94%]" />
                    </div>
                  </div>

                  <div className="pt-1 flex items-center justify-between text-[11px] text-ink-500">
                    <span>Verified Residences: <strong className="text-ink">{accommodations.length} Near Gate</strong></span>
                    <span>Saved: <strong className="text-terracotta">{totalSavedCount}</strong></span>
                  </div>
                </div>
              </div>
            </div>

            {/* Living Cost Simulation & Radial Spatial Deck Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              <div className="lg:col-span-12">
                <LivingCostCalculator initialRent={10500} />
              </div>
              <div className="lg:col-span-12">
                <CampusAstrolabe />
              </div>
            </div>

            {/* Spotlight Residences Carousel / Grid */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="font-serif text-2xl font-bold text-ink">
                    Curated Residences Around Campus
                  </h2>
                  <p className="text-xs text-ink-500">
                    Vetted student housing within walking distance of Christ University
                  </p>
                </div>
                <button
                  onClick={() => setActiveTab('housing')}
                  className="flex items-center gap-1 text-xs font-semibold text-terracotta hover:underline"
                >
                  <span>View All ({accommodations.length})</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {accommodations.slice(0, 3).map((item) => (
                  <AccommodationCard
                    key={item.id}
                    listing={item}
                    isSaved={savedAccommodationIds.includes(item.id)}
                    onToggleSave={handleToggleSaveAccommodation}
                    onSelect={() => {
                      setActiveTab('housing');
                    }}
                  />
                ))}
              </div>
            </div>

            {/* Quick Dispatch: Daily Provisions Feed */}
            <div className="editorial-card p-6 bg-white space-y-4">
              <div className="flex items-center justify-between border-b border-sand-200 pb-3">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-lg bg-amber-50 text-amber-700 flex items-center justify-center">
                    <UtensilsCrossed className="w-4 h-4 text-amber-600" />
                  </div>
                  <div>
                    <h2 className="font-serif text-lg font-bold text-ink">Daily Student Provisions</h2>
                    <p className="text-[11px] text-ink-500">Fast doorstep essentials for hostel dwellers</p>
                  </div>
                </div>
                <button
                  onClick={() => setActiveTab('services')}
                  className="text-xs font-semibold text-terracotta hover:underline"
                >
                  All Provisions →
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="p-4 bg-sand-50 rounded-xl border border-sand-200 space-y-2">
                  <span className="editorial-badge bg-white text-ink-700 text-[10px]">Tiffin Subscription</span>
                  <h3 className="font-serif font-bold text-sm text-ink">Annapurna Homestyle Mess</h3>
                  <p className="text-xs text-ink-500">Fresh pure-veg 2-meal daily thali delivered in hot thermal tiffins.</p>
                  <div className="pt-2 flex items-center justify-between text-xs">
                    <span className="font-serif font-bold text-ink">₹2,800/mo</span>
                    <a
                      href="https://wa.me/919876501234?text=Hi%2C%20I%20want%20to%20subscribe%20to%20Annapurna%20Mess."
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-2.5 py-1 bg-sage text-white rounded text-[11px] font-semibold"
                    >
                      Subscribe
                    </a>
                  </div>
                </div>

                <div className="p-4 bg-sand-50 rounded-xl border border-sand-200 space-y-2">
                  <span className="editorial-badge bg-white text-ink-700 text-[10px]">Valet Laundry</span>
                  <h3 className="font-serif font-bold text-sm text-ink">SpeedClean Student Wash</h3>
                  <p className="text-xs text-ink-500">Per-kg wash & steam iron with same-day doorstep pickup from hostel gate.</p>
                  <div className="pt-2 flex items-center justify-between text-xs">
                    <span className="font-serif font-bold text-ink">₹65/kg</span>
                    <a
                      href="https://wa.me/919876505678?text=Hi%2C%20I%20need%20a%20laundry%20pickup."
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-2.5 py-1 bg-sage text-white rounded text-[11px] font-semibold"
                    >
                      Book Pickup
                    </a>
                  </div>
                </div>

                <div className="p-4 bg-sand-50 rounded-xl border border-sand-200 space-y-2">
                  <span className="editorial-badge bg-white text-ink-700 text-[10px]">Pure Water Can</span>
                  <h3 className="font-serif font-bold text-sm text-ink">BlueDrop 20L Water Can</h3>
                  <p className="text-xs text-ink-500">Sanitized ISI-certified 20L mineral water bottles delivered to room floors.</p>
                  <div className="pt-2 flex items-center justify-between text-xs">
                    <span className="font-serif font-bold text-ink">₹50/can</span>
                    <a
                      href="https://wa.me/919876509988?text=Hi%2C%20please%20deliver%20a%2020L%20water%20can."
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-2.5 py-1 bg-sage text-white rounded text-[11px] font-semibold"
                    >
                      Order Can
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* VIEW 2: HOUSING EXPLORER */}
        {activeTab === 'housing' && (
          <div className="animate-in fade-in duration-300">
            <AccommodationExplorer
              initialListings={accommodations}
              savedIds={savedAccommodationIds}
              onToggleSave={handleToggleSaveAccommodation}
              selectedCollegeName={profile?.collegeName || 'Christ University'}
            />
          </div>
        )}

        {/* VIEW 3: LOCAL SERVICES & ESSENTIALS */}
        {activeTab === 'services' && (
          <div className="animate-in fade-in duration-300">
            <LocalServicesView
              initialServices={services}
              savedIds={savedServiceIds}
              onToggleSave={handleToggleSaveService}
            />
          </div>
        )}

        {/* VIEW 4: CAMPUS TRANSIT & COMMUTE GUIDE */}
        {activeTab === 'transit' && (
          <div className="animate-in fade-in duration-300">
            <CampusTransitView
              collegeName={profile?.collegeName || 'Christ University Central Campus, SG Palya'}
              collegeId={profile?.collegeId}
            />
          </div>
        )}

        {/* VIEW 5: AI BUDDY CONCIERGE */}
        {activeTab === 'ai' && (
          <div className="animate-in fade-in duration-300">
            <AIBuddyView
              studentName={user?.fullName || 'Scholar'}
              collegeName={profile?.collegeName || 'Christ University'}
              onNavigateToHousing={() => setActiveTab('housing')}
              onNavigateToTransit={() => setActiveTab('transit')}
              onNavigateToServices={() => setActiveTab('services')}
            />
          </div>
        )}

        {/* VIEW 6: STUDENT PROFILE & DOSSIER */}
        {activeTab === 'profile' && (
          <div className="animate-in fade-in duration-300">
            <StudentProfileView
              user={user}
              profile={profile}
              onProfileUpdated={(updated) => setProfile(updated)}
              onNavigateToSaved={() => setActiveTab('saved')}
            />
          </div>
        )}

        {/* VIEW 7: SAVED BOOKMARKS */}
        {activeTab === 'saved' && (
          <div className="animate-in fade-in duration-300">
            <SavedCollectionsView
              savedAccommodationIds={savedAccommodationIds}
              savedServiceIds={savedServiceIds}
              allAccommodations={accommodations}
              allServices={services}
              onRemoveAccommodation={handleToggleSaveAccommodation}
              onRemoveService={handleToggleSaveService}
              onNavigateToHousing={() => setActiveTab('housing')}
            />
          </div>
        )}
      </main>

      {/* Editorial Footer */}
      <footer className="border-t border-sand-300 bg-sand-100 py-8 mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-ink-500">
          <div className="flex items-center gap-2">
            <span className="font-serif font-bold text-ink">UrbanMate</span>
            <span>— The Sovereign Collegiate Relocation Society</span>
          </div>
          <div className="flex items-center gap-6">
            <button onClick={() => setActiveTab('transit')} className="hover:text-ink">
              Campus Night Safety
            </button>
            <button onClick={() => setActiveTab('housing')} className="hover:text-ink">
              Hostel Vetting Standards
            </button>
            <button onClick={() => setActiveTab('profile')} className="hover:text-ink">
              Student Privacy Charter
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
