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
  ShieldCheck, 
  Sun, 
  ChevronRight, 
  Loader2,
  TrendingUp,
  MessageCircle,
  Phone,
  CheckCircle2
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
import DottedCityGlobe from '@/components/discovery/DottedCityGlobe';
import AccommodationCard from '@/components/accommodations/AccommodationCard';

export default function StudentDashboardPage() {
  const router = useRouter();

  const [user, setUser] = useState<UserDTO | null>(null);
  const [profile, setProfile] = useState<StudentProfileDTO | null>(null);
  const [activeTab, setActiveTab] = useState<string>('overview');
  const [isLoading, setIsLoading] = useState<boolean>(true);

  const [accommodations, setAccommodations] = useState<AccommodationListingDTO[]>([]);
  const [services, setServices] = useState<ServiceListingDTO[]>([]);
  const [savedAccommodationIds, setSavedAccommodationIds] = useState<string[]>([]);
  const [savedServiceIds, setSavedServiceIds] = useState<string[]>([]);

  useEffect(() => {
    let isMounted = true;

    async function loadDashboardData() {
      try {
        const token = localStorage.getItem('urbanmate_token');
        if (!token) {
          router.replace('/');
          return;
        }

        const [me, prof] = await Promise.allSettled([
          api.auth.getMe(),
          api.profile.get(),
        ]);

        if (!isMounted) return;

        if (me.status === 'fulfilled') {
          setUser(me.value);
        } else {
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

        const [accRes, srvRes, savedRes] = await Promise.allSettled([
          api.accommodations.search(),
          api.services.search(),
          api.saved.getAll(),
        ]);

        if (!isMounted) return;

        if (accRes.status === 'fulfilled' && accRes.value?.length > 0) {
          setAccommodations(accRes.value);
        } else {
          setAccommodations([
            {
              id: 'acc_1',
              ownerId: 'own_1',
              title: 'Stanza Living Montreal House',
              description: 'Luxury student living 350m from Christ University Gate 2. Daily housekeeping, fiber WiFi, gym, biometric security, and 3-time chef-prepared buffet meals.',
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
              description: 'Exclusive, secure residence for female scholars. 24/7 female warden on premise, biometric gate curfew, rooftop reading deck, and organic mess.',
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
      <div className="min-h-screen bg-skyBrand-50/50 flex flex-col items-center justify-center p-4">
        <div className="bg-white p-5 rounded-2xl border border-skyBrand-100 shadow-sm flex items-center gap-3">
          <Loader2 className="w-5 h-5 text-skyBrand-500 animate-spin" />
          <span className="font-heading text-xs font-bold text-navyText">
            Loading Student Workspace...
          </span>
        </div>
      </div>
    );
  }

  const totalSavedCount = savedAccommodationIds.length + savedServiceIds.length;

  return (
    <div className="min-h-screen flex flex-col bg-[#F4F8FD]">
      {/* Sleek Compact Header */}
      <AppHeader
        user={user}
        profile={profile}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        savedCount={totalSavedCount}
        onLogout={handleLogout}
      />

      {/* Main Page Body */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-5 space-y-6">
        {/* VIEW 1: OVERVIEW DASHBOARD */}
        {activeTab === 'overview' && (
          <div className="space-y-6 animate-in fade-in duration-200">
            {/* Clean Executive Welcome Hero */}
            <div className="bg-white rounded-2xl border border-skyBrand-100 shadow-sm p-5 sm:p-7 relative overflow-hidden">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
                {/* Left Welcome Copy */}
                <div className="lg:col-span-8 space-y-3">
                  <div className="flex items-center gap-2">
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-skyBrand-100 text-skyBrand-700">
                      <Sparkles className="w-3 h-3 text-skyBrand-500" /> Bengaluru Campus Society
                    </span>
                    <span className="text-xs text-navyText-400 font-medium hidden sm:inline">• Active Semester</span>
                  </div>

                  <h1 className="font-heading text-2xl sm:text-4xl font-extrabold text-navyText tracking-tight">
                    Welcome back,{' '}
                    <span className="bg-gradient-to-r from-skyBrand-600 to-lavenderBrand-600 bg-clip-text text-transparent">
                      {user?.fullName?.split(' ')[0] || 'Scholar'}
                    </span>
                  </h1>

                  <p className="text-xs sm:text-sm text-navyText-500 max-w-xl leading-relaxed font-medium">
                    Your relocation hub is synchronized with <strong className="text-navyText font-bold">{profile?.collegeName?.split(',')[0] || 'Christ University'}</strong>. Browse vetted student housing, simulate your monthly budget, and explore campus transit.
                  </p>

                  {/* Clean Action Pills */}
                  <div className="flex flex-wrap items-center gap-2.5 pt-1">
                    <button
                      onClick={() => setActiveTab('housing')}
                      className="flex items-center gap-1.5 px-4 py-2 bg-skyBrand-500 text-white rounded-xl text-xs font-bold hover:bg-skyBrand-600 transition-all shadow-xs"
                    >
                      <Home className="w-3.5 h-3.5" />
                      <span>Find Accommodations</span>
                    </button>

                    <button
                      onClick={() => setActiveTab('transit')}
                      className="flex items-center gap-1.5 px-4 py-2 bg-skyBrand-50 hover:bg-skyBrand-100 text-navyText-700 rounded-xl text-xs font-bold border border-skyBrand-100 transition-all"
                    >
                      <Navigation2 className="w-3.5 h-3.5 text-emerald-500" />
                      <span>Campus Transit</span>
                    </button>

                    <button
                      onClick={() => setActiveTab('ai')}
                      className="flex items-center gap-1.5 px-4 py-2 bg-skyBrand-50 hover:bg-skyBrand-100 text-navyText-700 rounded-xl text-xs font-bold border border-skyBrand-100 transition-all"
                    >
                      <Sparkles className="w-3.5 h-3.5 text-skyBrand-500" />
                      <span>Ask AI Buddy</span>
                    </button>
                  </div>
                </div>

                {/* Right Compact Status Strip */}
                <div className="lg:col-span-4 bg-gradient-to-br from-skyBrand-50/70 to-white p-4 sm:p-5 rounded-2xl border border-skyBrand-100 space-y-3.5">
                  <div className="flex items-center justify-between text-xs pb-2 border-b border-skyBrand-100">
                    <span className="font-bold text-navyText flex items-center gap-1.5">
                      <Sun className="w-4 h-4 text-amber-500" /> Bengaluru Weather
                    </span>
                    <span className="font-heading font-extrabold text-navyText">24°C Pleasant</span>
                  </div>

                  <div className="space-y-1.5 text-xs">
                    <div className="flex justify-between text-navyText-600 font-semibold">
                      <span className="text-navyText-400">Campus Readiness:</span>
                      <span className="text-emerald-600 font-bold">94% Complete</span>
                    </div>
                    <div className="w-full bg-skyBrand-100 h-2 rounded-full overflow-hidden">
                      <div className="bg-gradient-to-r from-skyBrand-500 to-emerald-500 h-full w-[94%]" />
                    </div>
                  </div>

                  <div className="pt-1 flex items-center justify-between text-[11px] text-navyText-500 font-medium">
                    <span>Verified Stays: <strong className="text-navyText font-bold">{accommodations.length} Nearby</strong></span>
                    <span>Saved: <strong className="text-skyBrand-600 font-bold">{totalSavedCount}</strong></span>
                  </div>
                </div>
              </div>
            </div>

            {/* SIGNATURE 3D DOTTED SPATIAL MAP */}
            <DottedCityGlobe />

            {/* ORGANIZED MONTHLY BUDGET CALCULATOR */}
            <LivingCostCalculator initialRent={10500} />

            {/* CURATED RESIDENCES SECTION - SMALLER, CONSISTENT CARDS */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="font-heading text-lg sm:text-xl font-bold text-navyText">
                    Curated Student Residences
                  </h2>
                  <p className="text-xs text-navyText-400 font-medium">
                    Verified PGs and hostels within walking distance of campus
                  </p>
                </div>
                <button
                  onClick={() => setActiveTab('housing')}
                  className="flex items-center gap-1 text-xs font-bold text-skyBrand-600 hover:text-skyBrand-700 transition-colors"
                >
                  <span>View All ({accommodations.length})</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>

              {/* 3-Column Compact Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {accommodations.slice(0, 3).map((item) => (
                  <AccommodationCard
                    key={item.id}
                    listing={item}
                    isSaved={savedAccommodationIds.includes(item.id)}
                    onToggleSave={handleToggleSaveAccommodation}
                    onSelect={() => setActiveTab('housing')}
                  />
                ))}
              </div>
            </div>

            {/* DAILY STUDENT ESSENTIALS FEED */}
            <div className="bg-white rounded-2xl border border-skyBrand-100 shadow-sm p-5 sm:p-6 space-y-4">
              <div className="flex items-center justify-between border-b border-skyBrand-50 pb-3">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-xl bg-skyBrand-50 text-skyBrand-500 flex items-center justify-center font-bold">
                    <UtensilsCrossed className="w-4 h-4" />
                  </div>
                  <div>
                    <h2 className="font-heading text-base font-bold text-navyText">Daily Student Services</h2>
                    <p className="text-xs text-navyText-400 font-medium">Verified local provisions with hostel doorstep delivery</p>
                  </div>
                </div>
                <button
                  onClick={() => setActiveTab('services')}
                  className="text-xs font-bold text-skyBrand-600 hover:text-skyBrand-700"
                >
                  All Services →
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {/* Tiffin */}
                <div className="p-4 bg-skyBrand-50/50 rounded-xl border border-skyBrand-100/70 flex flex-col justify-between">
                  <div className="space-y-1 mb-2">
                    <span className="inline-block px-2 py-0.5 rounded text-[9px] font-bold uppercase bg-white text-navyText border border-skyBrand-100">
                      Tiffin Subscription
                    </span>
                    <h3 className="font-heading font-bold text-sm text-navyText">Annapurna Homestyle Mess</h3>
                    <p className="text-xs text-navyText-500 font-medium line-clamp-2">Fresh pure-veg 2-meal daily thali in insulated hot carriers.</p>
                  </div>
                  <div className="pt-2 border-t border-skyBrand-100/60 flex items-center justify-between text-xs">
                    <span className="font-heading font-extrabold text-navyText">₹2,800/mo</span>
                    <a
                      href="https://wa.me/919876501234?text=Hi%2C%20I%20want%20to%20subscribe%20to%20Annapurna%20Mess."
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-2.5 py-1 bg-emerald-500 text-white rounded-lg text-xs font-bold shadow-xs hover:bg-emerald-600 transition-colors"
                    >
                      Subscribe
                    </a>
                  </div>
                </div>

                {/* Laundry */}
                <div className="p-4 bg-skyBrand-50/50 rounded-xl border border-skyBrand-100/70 flex flex-col justify-between">
                  <div className="space-y-1 mb-2">
                    <span className="inline-block px-2 py-0.5 rounded text-[9px] font-bold uppercase bg-white text-navyText border border-skyBrand-100">
                      Valet Laundry
                    </span>
                    <h3 className="font-heading font-bold text-sm text-navyText">SpeedClean Student Wash</h3>
                    <p className="text-xs text-navyText-500 font-medium line-clamp-2">Wash & steam iron with 24hr doorstep pickup from hostel gate.</p>
                  </div>
                  <div className="pt-2 border-t border-skyBrand-100/60 flex items-center justify-between text-xs">
                    <span className="font-heading font-extrabold text-navyText">₹65/kg</span>
                    <a
                      href="https://wa.me/919876505678?text=Hi%2C%20I%20need%20a%20laundry%20pickup."
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-2.5 py-1 bg-emerald-500 text-white rounded-lg text-xs font-bold shadow-xs hover:bg-emerald-600 transition-colors"
                    >
                      Book Pickup
                    </a>
                  </div>
                </div>

                {/* Water Can */}
                <div className="p-4 bg-skyBrand-50/50 rounded-xl border border-skyBrand-100/70 flex flex-col justify-between">
                  <div className="space-y-1 mb-2">
                    <span className="inline-block px-2 py-0.5 rounded text-[9px] font-bold uppercase bg-white text-navyText border border-skyBrand-100">
                      Pure Water Can
                    </span>
                    <h3 className="font-heading font-bold text-sm text-navyText">BlueDrop 20L Water Supply</h3>
                    <p className="text-xs text-navyText-500 font-medium line-clamp-2">Sanitized ISI-certified 20L mineral water delivered to room floors.</p>
                  </div>
                  <div className="pt-2 border-t border-skyBrand-100/60 flex items-center justify-between text-xs">
                    <span className="font-heading font-extrabold text-navyText">₹50/can</span>
                    <a
                      href="https://wa.me/919876509988?text=Hi%2C%20please%20deliver%20a%2020L%20water%20can."
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-2.5 py-1 bg-emerald-500 text-white rounded-lg text-xs font-bold shadow-xs hover:bg-emerald-600 transition-colors"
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
          <div className="animate-in fade-in duration-200">
            <AccommodationExplorer
              initialListings={accommodations}
              savedIds={savedAccommodationIds}
              onToggleSave={handleToggleSaveAccommodation}
              selectedCollegeName={profile?.collegeName || 'Christ University'}
            />
          </div>
        )}

        {/* VIEW 3: DAILY SERVICES */}
        {activeTab === 'services' && (
          <div className="animate-in fade-in duration-200">
            <LocalServicesView
              initialServices={services}
              savedIds={savedServiceIds}
              onToggleSave={handleToggleSaveService}
            />
          </div>
        )}

        {/* VIEW 4: CAMPUS TRANSIT */}
        {activeTab === 'transit' && (
          <div className="animate-in fade-in duration-200">
            <CampusTransitView
              collegeName={profile?.collegeName || 'Christ University Central Campus, SG Palya'}
              collegeId={profile?.collegeId}
            />
          </div>
        )}

        {/* VIEW 5: AI BUDDY */}
        {activeTab === 'ai' && (
          <div className="animate-in fade-in duration-200">
            <AIBuddyView
              studentName={user?.fullName || 'Scholar'}
              collegeName={profile?.collegeName || 'Christ University'}
              onNavigateToHousing={() => setActiveTab('housing')}
              onNavigateToTransit={() => setActiveTab('transit')}
              onNavigateToServices={() => setActiveTab('services')}
            />
          </div>
        )}

        {/* VIEW 6: STUDENT PROFILE */}
        {activeTab === 'profile' && (
          <div className="animate-in fade-in duration-200">
            <StudentProfileView
              user={user}
              profile={profile}
              onProfileUpdated={(updated) => setProfile(updated)}
              onNavigateToSaved={() => setActiveTab('saved')}
            />
          </div>
        )}

        {/* VIEW 7: SAVED PLACES */}
        {activeTab === 'saved' && (
          <div className="animate-in fade-in duration-200">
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

      {/* Clean Compact Footer */}
      <footer className="border-t border-skyBrand-100 bg-white/90 py-4 mt-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-navyText-400 font-medium">
          <div className="flex items-center gap-2">
            <span className="font-heading font-extrabold text-navyText">UrbanMate</span>
            <span>• Bengaluru Student Relocation Society</span>
          </div>
          <div className="flex items-center gap-5">
            <button onClick={() => setActiveTab('transit')} className="hover:text-skyBrand-600 transition-colors">
              Night Safety
            </button>
            <button onClick={() => setActiveTab('housing')} className="hover:text-skyBrand-600 transition-colors">
              Vetting Standards
            </button>
            <button onClick={() => setActiveTab('profile')} className="hover:text-skyBrand-600 transition-colors">
              Student Privacy
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
