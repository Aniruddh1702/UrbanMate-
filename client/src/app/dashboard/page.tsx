'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { 
  Sparkles, 
  MapPin, 
  Compass, 
  Building2, 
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
  CheckCircle2,
  Radar,
  GraduationCap,
  Clock,
  Zap,
  ShieldAlert,
  Flame,
  ArrowRight
} from 'lucide-react';
import { 
  UserDTO, 
  StudentProfileDTO, 
  AccommodationListingDTO, 
  ServiceListingDTO,
  AccommodationType,
  TargetGender,
  Amenity,
  ServiceCategory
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
  const [welcomeKey, setWelcomeKey] = useState<number>(0);

  // Re-trigger animation whenever activeTab switches back to 'overview'
  useEffect(() => {
    if (activeTab === 'overview') {
      setWelcomeKey((prev) => prev + 1);
    }
  }, [activeTab]);

  // Re-trigger animation whenever user returns/focuses back on this browser window or tab
  useEffect(() => {
    const handleReturnToPage = () => {
      if (document.visibilityState === 'visible') {
        setWelcomeKey((prev) => prev + 1);
      }
    };
    window.addEventListener('focus', handleReturnToPage);
    document.addEventListener('visibilitychange', handleReturnToPage);
    return () => {
      window.removeEventListener('focus', handleReturnToPage);
      document.removeEventListener('visibilitychange', handleReturnToPage);
    };
  }, []);

  const getTimeGreeting = () => {
    const hour = new Date().getHours();
    if (hour >= 4 && hour < 12) return 'Good morning';
    if (hour >= 12 && hour < 17) return 'Good afternoon';
    return 'Good evening';
  };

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
            collegeName: 'Christ University, SG Palya Central Campus',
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

        // Fallback creative accommodation listings
        const creativeAccommodations: AccommodationListingDTO[] = [
          {
            id: 'acc_1',
            ownerId: 'own_1',
            title: 'The Lumina Pavilion — Boutique Co-Living',
            description: 'Ultra-modern scholar residence directly opposite Christ Gate 2. Features soundproof private study pods, 300 Mbps fiber WiFi, biometric corridor security, and 3-time chef-prepared buffet meals.',
            type: AccommodationType.PG,
            targetGender: TargetGender.CO_ED,
            cityId: 'bengaluru',
            address: '42, 5th Cross, SG Palya Main Road',
            locality: 'SG Palya (Opp Gate 2), Bengaluru',
            location: { type: 'Point', coordinates: [77.6062, 12.9345] },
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
              Amenity.AC,
              Amenity.FOOD_INCLUDED,
              Amenity.ATTACHED_WASHROOM,
              Amenity.BIOMETRIC,
              Amenity.LAUNDRY,
              Amenity.POWER_BACKUP,
            ],
            images: [
              { url: 'https://images.unsplash.com/photo-1555854877-bab0e564b8d5?auto=format&fit=crop&w=800&q=80', isVerified: true },
              { url: 'https://images.unsplash.com/photo-1595526114035-0d45ed16cfbf?auto=format&fit=crop&w=800&q=80', isVerified: true },
            ],
            isVerified: true,
            averageRating: 4.9,
            reviewCount: 48,
            isActive: true,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
          },
          {
            id: 'acc_2',
            ownerId: 'own_2',
            title: 'Aura Lofts & Atelier — Designer Scholar Suites',
            description: 'Executive student suites with attached private balconies, ergonomic Herman Miller study desks, 100 Mbps fiber LAN, power backup, and hygienic home-style North/South food.',
            type: AccommodationType.PG,
            targetGender: TargetGender.BOYS,
            cityId: 'bengaluru',
            address: '18, 1st Main, Tavarekere, Koramangala 1st Block',
            locality: 'Tavarekere Hub, Bengaluru',
            location: { type: 'Point', coordinates: [77.6145, 12.9288] },
            pricing: {
              singleOccupancyPrice: 14500,
              doubleOccupancyPrice: 9800,
              tripleOccupancyPrice: 7800,
              securityDeposit: 12000,
              noticePeriodDays: 30,
              electricityChargesExtra: false,
            },
            amenities: [
              Amenity.WIFI,
              Amenity.AC,
              Amenity.FOOD_INCLUDED,
              Amenity.ATTACHED_WASHROOM,
              Amenity.CCTV,
              Amenity.POWER_BACKUP,
            ],
            images: [
              { url: 'https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?auto=format&fit=crop&w=800&q=80', isVerified: true },
            ],
            isVerified: true,
            averageRating: 4.8,
            reviewCount: 36,
            isActive: true,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
          },
          {
            id: 'acc_3',
            ownerId: 'own_3',
            title: 'The Cambridge Guild Manor — Girls Luxury Sanctuary',
            description: 'Exclusive, highly secure residence for female scholars. 24/7 female warden on premise, biometric gate curfew, rooftop stargazing and reading deck, and pure organic kitchen mess.',
            type: AccommodationType.HOSTEL,
            targetGender: TargetGender.GIRLS,
            cityId: 'bengaluru',
            address: 'Opposite Christ Back Gate, SG Palya',
            locality: 'SG Palya (Near Gate 1), Bengaluru',
            location: { type: 'Point', coordinates: [77.6055, 12.9351] },
            pricing: {
              singleOccupancyPrice: 15500,
              doubleOccupancyPrice: 10500,
              tripleOccupancyPrice: 8200,
              securityDeposit: 15000,
              noticePeriodDays: 30,
              electricityChargesExtra: false,
            },
            amenities: [
              Amenity.WIFI,
              Amenity.FOOD_INCLUDED,
              Amenity.ATTACHED_WASHROOM,
              Amenity.BIOMETRIC,
              Amenity.CCTV,
              Amenity.ROOM_CLEANING,
            ],
            images: [
              { url: 'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?auto=format&fit=crop&w=800&q=80', isVerified: true },
            ],
            isVerified: true,
            averageRating: 4.9,
            reviewCount: 52,
            isActive: true,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
          },
          {
            id: 'acc_4',
            ownerId: 'own_4',
            title: 'Vanguard Scholastic House — Men’s Executive Manor',
            description: 'Tech-enabled boys residency in Koramangala 1st Block. Gigabit LAN ports in each cubicle, in-house gym access, power backup, and complimentary laundry valet.',
            type: AccommodationType.PG,
            targetGender: TargetGender.BOYS,
            cityId: 'bengaluru',
            address: '88, 7th Cross, Koramangala 1st Block',
            locality: 'Koramangala 1st Block, Bengaluru',
            location: { type: 'Point', coordinates: [77.6245, 12.9352] },
            pricing: {
              singleOccupancyPrice: 15000,
              doubleOccupancyPrice: 10200,
              tripleOccupancyPrice: 8000,
              securityDeposit: 14000,
              noticePeriodDays: 30,
              electricityChargesExtra: false,
            },
            amenities: [
              Amenity.WIFI,
              Amenity.AC,
              Amenity.FOOD_INCLUDED,
              Amenity.POWER_BACKUP,
              Amenity.LAUNDRY,
            ],
            images: [
              { url: 'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=800&q=80', isVerified: true },
            ],
            isVerified: true,
            averageRating: 4.7,
            reviewCount: 29,
            isActive: true,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
          },
          {
            id: 'acc_5',
            ownerId: 'own_5',
            title: 'Solstice Studio Suites — Dual Academic Studios',
            description: 'Modern studio apartments with integrated kitchenettes, private attached balconies, ergonomic study corners, and high-speed fiber for senior scholars.',
            type: AccommodationType.SHARED_FLAT,
            targetGender: TargetGender.CO_ED,
            cityId: 'bengaluru',
            address: '12, Bhavani Nagar Main Road',
            locality: 'SG Palya / Bhavani Nagar',
            location: { type: 'Point', coordinates: [77.6085, 12.9341] },
            pricing: {
              singleOccupancyPrice: 18000,
              doubleOccupancyPrice: 12000,
              tripleOccupancyPrice: 9000,
              securityDeposit: 20000,
              noticePeriodDays: 30,
              electricityChargesExtra: false,
            },
            amenities: [
              Amenity.WIFI,
              Amenity.AC,
              Amenity.ATTACHED_WASHROOM,
              Amenity.POWER_BACKUP,
            ],
            images: [
              { url: 'https://images.unsplash.com/photo-1540518614846-7ede433c4ef3?auto=format&fit=crop&w=800&q=80', isVerified: true },
            ],
            isVerified: true,
            averageRating: 4.8,
            reviewCount: 31,
            isActive: true,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
          },
          {
            id: 'acc_6',
            ownerId: 'own_6',
            title: 'The Ivy Haven Quarters — Academic Scholar Co-Living',
            description: 'Calm academic living with a silent library annex, tutor rooms, organic daily tiffins, and doorstep transit feeder to Dairy Circle metro.',
            type: AccommodationType.PG,
            targetGender: TargetGender.CO_ED,
            cityId: 'bengaluru',
            address: '22, 3rd Cross, SG Palya',
            locality: 'SG Palya, Bengaluru',
            location: { type: 'Point', coordinates: [77.6075, 12.9348] },
            pricing: {
              singleOccupancyPrice: 16000,
              doubleOccupancyPrice: 10800,
              tripleOccupancyPrice: 8400,
              securityDeposit: 15000,
              noticePeriodDays: 30,
              electricityChargesExtra: false,
            },
            amenities: [
              Amenity.WIFI,
              Amenity.FOOD_INCLUDED,
              Amenity.ATTACHED_WASHROOM,
              Amenity.BIOMETRIC,
            ],
            images: [
              { url: 'https://images.unsplash.com/photo-1595526114035-0d45ed16cfbf?auto=format&fit=crop&w=800&q=80', isVerified: true },
            ],
            isVerified: true,
            averageRating: 4.9,
            reviewCount: 42,
            isActive: true,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
          },
        ];

        if (accRes.status === 'fulfilled' && accRes.value?.length > 0) {
          setAccommodations(accRes.value);
        } else {
          setAccommodations(creativeAccommodations);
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
            Synchronizing Campus Habitat OS...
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
        {/* VIEW 1: CAMPUS RADAR (OVERVIEW) */}
        {activeTab === 'overview' && (
          <div
            key={welcomeKey}
            className="relative py-24 sm:py-36 flex flex-col items-center justify-center text-center animate-pop-greeting overflow-hidden select-none"
          >
            {/* Ambient Breathing Glow Rings */}
            <div className="absolute w-72 h-72 sm:w-96 sm:h-96 rounded-full bg-gradient-to-tr from-skyBrand-200/50 via-lavenderBrand-200/40 to-transparent blur-3xl pointer-events-none animate-glow" />
            <div className="absolute w-48 h-48 rounded-full bg-gradient-to-br from-roseBrand-100/40 via-skyBrand-100/30 to-transparent blur-2xl pointer-events-none animate-float" />

            {/* Floating Top Time Badge */}
            <div className="relative z-10 inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/90 backdrop-blur-md border border-skyBrand-100 text-xs font-bold text-navyText shadow-xs mb-4">
              <Sparkles className="w-3.5 h-3.5 text-skyBrand-500 animate-pulse" />
              <span>{getTimeGreeting()}</span>
              <span className="text-skyBrand-300">•</span>
              <span className="text-navyText-500 font-medium">
                {profile?.collegeName?.split(',')[0] || 'Christ University'}
              </span>
            </div>

            {/* Main Animated Welcome Line */}
            <h1 className="relative z-10 font-heading text-3xl sm:text-5xl lg:text-6xl font-extrabold text-navyText tracking-tight flex items-center justify-center gap-3 flex-wrap">
              <span>Welcome back,</span>
              <span className="bg-gradient-to-r from-skyBrand-600 via-skyBrand-500 to-lavenderBrand-600 bg-clip-text text-transparent animate-shimmer-text">
                {user?.fullName?.split(' ')[0] || 'Scholar'}
              </span>
              <span className="animate-wave text-3xl sm:text-5xl" role="img" aria-label="waving hand">
                👋
              </span>
            </h1>

            {/* Clean Subtitle */}
            <p className="relative z-10 text-xs sm:text-sm text-navyText-400 font-medium mt-3 max-w-md">
              Your personalized campus workspace is active and ready.
            </p>
          </div>
        )}

        {/* VIEW 2: SCHOLAR QUARTERS (HOUSING EXPLORER) */}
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

        {/* VIEW 3: CAMPUS CONCIERGE (DAILY SERVICES) */}
        {activeTab === 'services' && (
          <div className="animate-in fade-in duration-200">
            <LocalServicesView
              initialServices={services}
              savedIds={savedServiceIds}
              onToggleSave={handleToggleSaveService}
            />
          </div>
        )}

        {/* VIEW 4: TRANSIT & NIGHT SAFETY */}
        {activeTab === 'transit' && (
          <div className="animate-in fade-in duration-200">
            <CampusTransitView
              collegeName={profile?.collegeName || 'Christ University Central Campus, SG Palya'}
              collegeId={profile?.collegeId}
            />
          </div>
        )}

        {/* VIEW 5: MATEAI COPILOT */}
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

        {/* VIEW 6: SCHOLAR ID & PASSPORT */}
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

        {/* VIEW 7: SAVED HUB */}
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
            <span>• Bengaluru Campus Habitat OS</span>
          </div>
          <div className="flex items-center gap-5">
            <button onClick={() => setActiveTab('transit')} className="hover:text-skyBrand-600 transition-colors">
              Night Safety Corridor
            </button>
            <button onClick={() => setActiveTab('housing')} className="hover:text-skyBrand-600 transition-colors">
              Vetting Standards
            </button>
            <button onClick={() => setActiveTab('profile')} className="hover:text-skyBrand-600 transition-colors">
              Scholar Passport
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
