'use client';

import React, { useState, useEffect, useCallback } from 'react';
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
  ArrowRight,
  ArrowLeft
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
import LocalServicesView, { ALL_DAILY_FACILITY_SERVICES } from '@/components/services/LocalServicesView';
import AIBuddyView from '@/components/ai/AIBuddyView';
import SavedCollectionsView from '@/components/saved/SavedCollectionsView';
import LivingCostCalculator from '@/components/dashboard/LivingCostCalculator';
import AccommodationCard from '@/components/accommodations/AccommodationCard';
import WelcomeHero from '@/components/dashboard/WelcomeHero';

const DEFAULT_ACCOMMODATIONS: AccommodationListingDTO[] = [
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
  {
    id: 'acc_7',
    ownerId: 'own_7',
    title: 'Greenfield Budget Scholar Stays',
    description: 'Affordable, clean student rooms within 4 minutes walking distance from Christ Gate 1. Includes nutritious daily meals and clean drinking water.',
    type: AccommodationType.PG,
    targetGender: TargetGender.BOYS,
    cityId: 'bengaluru',
    address: '5, 2nd Cross, Bhavani Nagar',
    locality: 'Bhavani Nagar (Near Gate 1)',
    location: { type: 'Point', coordinates: [77.6070, 12.9338] },
    pricing: {
      singleOccupancyPrice: 9000,
      doubleOccupancyPrice: 6800,
      tripleOccupancyPrice: 5500,
      securityDeposit: 10000,
      noticePeriodDays: 30,
      electricityChargesExtra: false,
    },
    amenities: [
      Amenity.WIFI,
      Amenity.FOOD_INCLUDED,
      Amenity.CCTV,
      Amenity.WATER_PURIFIER,
    ],
    images: [
      { url: 'https://images.unsplash.com/photo-1555854877-bab0e564b8d5?auto=format&fit=crop&w=800&q=80', isVerified: true },
    ],
    isVerified: true,
    averageRating: 4.6,
    reviewCount: 22,
    isActive: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'acc_8',
    ownerId: 'own_8',
    title: 'Serene Heights Executive Residences',
    description: 'High-end air-conditioned suites in Koramangala 4th Block featuring private workspaces, daily room cleaning, high-speed fiber, and biometric safety.',
    type: AccommodationType.HOSTEL,
    targetGender: TargetGender.GIRLS,
    cityId: 'bengaluru',
    address: '77, 80 Feet Road, Koramangala 4th Block',
    locality: 'Koramangala 4th Block',
    location: { type: 'Point', coordinates: [77.6280, 12.9320] },
    pricing: {
      singleOccupancyPrice: 22000,
      doubleOccupancyPrice: 14000,
      tripleOccupancyPrice: undefined,
      securityDeposit: 25000,
      noticePeriodDays: 30,
      electricityChargesExtra: false,
    },
    amenities: [
      Amenity.WIFI,
      Amenity.AC,
      Amenity.ATTACHED_WASHROOM,
      Amenity.POWER_BACKUP,
      Amenity.LAUNDRY,
      Amenity.BIOMETRIC,
      Amenity.ROOM_CLEANING,
    ],
    images: [
      { url: 'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?auto=format&fit=crop&w=800&q=80', isVerified: true },
    ],
    isVerified: true,
    averageRating: 4.9,
    reviewCount: 38,
    isActive: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
];

export default function StudentDashboardPage() {
  const router = useRouter();

  const [user, setUser] = useState<UserDTO | null>(() => {
    if (typeof window !== 'undefined') {
      const storedName = localStorage.getItem('urbanmate_user_name');
      if (storedName) {
        return {
          id: 'sch_local_88',
          email: 'student@urbanmate.app',
          fullName: storedName,
          role: 'student' as any,
          status: 'active' as any,
          isEmailVerified: true,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        };
      }
    }
    return null;
  });
  const [profile, setProfile] = useState<StudentProfileDTO | null>(null);
  const [activeTab, setActiveTab] = useState<string>('dashboard');
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [welcomeKey, setWelcomeKey] = useState<number>(0);
  const [welcomeState, setWelcomeState] = useState<'animating' | 'exiting' | 'hidden'>('animating');

  // Triggered solely by the WelcomeHero animation completion event (no arbitrary timer)
  const handleWelcomeComplete = useCallback(() => {
    setWelcomeState('exiting');
    const exitTimer = setTimeout(() => {
      setWelcomeState('hidden');
    }, 400);
    return () => clearTimeout(exitTimer);
  }, []);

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

  const [accommodations, setAccommodations] = useState<AccommodationListingDTO[]>(DEFAULT_ACCOMMODATIONS);
  const [services, setServices] = useState<ServiceListingDTO[]>(ALL_DAILY_FACILITY_SERVICES as any[]);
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

        if (me.status === 'fulfilled' && me.value) {
          const storedName = typeof window !== 'undefined' ? localStorage.getItem('urbanmate_user_name') : null;
          const resolvedName = storedName || me.value.fullName || 'Aniruddh';
          setUser({
            ...me.value,
            fullName: resolvedName,
          });
          if (typeof window !== 'undefined') {
            localStorage.setItem('urbanmate_user_name', resolvedName);
          }
        } else {
          const storedName = (typeof window !== 'undefined' ? localStorage.getItem('urbanmate_user_name') : null) || 'Aniruddh';
          setUser({
            id: 'sch_local_88',
            email: 'student@urbanmate.app',
            fullName: storedName,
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
          setAccommodations(DEFAULT_ACCOMMODATIONS);
        }

        if (srvRes.status === 'fulfilled' && srvRes.value?.length > 0) {
          setServices(srvRes.value);
        } else {
          setServices(ALL_DAILY_FACILITY_SERVICES as any[]);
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

  const getDisplayFirstName = () => {
    if (user?.fullName) {
      return user.fullName.trim().split(' ')[0];
    }
    if (typeof window !== 'undefined') {
      const stored = localStorage.getItem('urbanmate_user_name');
      if (stored) return stored.trim().split(' ')[0];
    }
    return 'Aniruddh';
  };

  const handleLogout = async () => {
    try {
      await api.auth.logout();
    } catch (_) {}
    localStorage.removeItem('urbanmate_token');
    localStorage.removeItem('urbanmate_user_name');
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
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-5 space-y-8">
        {/* DEDICATED FEATURE PAGES */}
        {activeTab !== 'dashboard' && activeTab !== 'overview' ? (
          <div className="space-y-6 animate-in fade-in duration-200">
            {/* Dedicated Page Return Header */}
            <div className="flex items-center justify-between bg-white rounded-2xl border border-skyBrand-100 p-4 sm:px-6 shadow-xs">
              <button
                onClick={() => setActiveTab('dashboard')}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-skyBrand-50 hover:bg-skyBrand-500 text-skyBrand-700 hover:text-white text-xs font-bold transition-all border border-skyBrand-200 hover:border-skyBrand-500 shadow-xs group"
              >
                <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
                <span>Back to Dashboard</span>
              </button>
              <div className="text-right hidden sm:block">
                <span className="text-[11px] font-bold text-navyText-400 uppercase tracking-wider">
                  UrbanMate Campus Habitat OS
                </span>
                <p className="text-xs font-semibold text-navyText">
                  {profile?.collegeName?.split(',')[0] || 'Christ University'}
                </p>
              </div>
            </div>

            {/* Dedicated Components */}
            {activeTab === 'student-stay' && (
              <AccommodationExplorer
                initialListings={accommodations}
                savedIds={savedAccommodationIds}
                onToggleSave={handleToggleSaveAccommodation}
                selectedCollegeName={profile?.collegeName || 'Christ University'}
              />
            )}
            {activeTab === 'daily-facility' && (
              <LocalServicesView
                initialServices={services}
                savedIds={savedServiceIds}
                onToggleSave={handleToggleSaveService}
              />
            )}
            {activeTab === 'transport' && (
              <CampusTransitView
                collegeName={profile?.collegeName || 'Christ University Central Campus, SG Palya'}
                collegeId={profile?.collegeId}
              />
            )}
            {activeTab === 'my-buddy' && (
              <AIBuddyView
                studentName={user?.fullName || 'Scholar'}
                collegeName={profile?.collegeName || 'Christ University'}
                onNavigateToHousing={() => setActiveTab('student-stay')}
                onNavigateToTransit={() => setActiveTab('transport')}
                onNavigateToServices={() => setActiveTab('daily-facility')}
                onNavigateToSaved={() => setActiveTab('saved')}
                onNavigateToProfile={() => setActiveTab('your-credentials')}
              />
            )}
            {activeTab === 'your-credentials' && (
              <StudentProfileView
                user={user}
                profile={profile}
                onProfileUpdated={(updated) => setProfile(updated)}
                onNavigateToSaved={() => setActiveTab('saved')}
              />
            )}
            {activeTab === 'saved' && (
              <SavedCollectionsView
                savedAccommodationIds={savedAccommodationIds}
                savedServiceIds={savedServiceIds}
                allAccommodations={accommodations}
                allServices={services}
                onRemoveAccommodation={handleToggleSaveAccommodation}
                onRemoveService={handleToggleSaveService}
                onNavigateToHousing={() => setActiveTab('student-stay')}
              />
            )}
          </div>
        ) : (
          <div className="w-full">
            {/* 0. WELCOME HERO ANIMATION — Animates first, then smoothly hides once complete */}
            {welcomeState !== 'hidden' && (
              <div
                className={`transition-all duration-400 ease-out ${
                  welcomeState === 'exiting'
                    ? 'opacity-0 -translate-y-4 pointer-events-none scale-[0.98]'
                    : 'opacity-100 translate-y-0 scale-100'
                }`}
              >
                <WelcomeHero
                  name={getDisplayFirstName()}
                  collegeName={profile?.collegeName?.split(',')[0] || 'Christ University'}
                  triggerKey={welcomeKey}
                  onAnimationComplete={handleWelcomeComplete}
                />
              </div>
            )}

            {/* DASHBOARD PREVIEW COMPONENTS — Revealed directly below the navbar once the welcome section disappears */}
            {welcomeState === 'hidden' && (
              <div className="space-y-6 animate-in fade-in slide-in-from-top-3 duration-500">
                <div className="flex items-center justify-between pb-1">
                  <div>
                    <h2 className="font-heading text-lg sm:text-xl font-extrabold text-navyText">
                      Campus Habitat Overview
                    </h2>
                    <p className="text-xs text-navyText-400 font-medium">
                      Essential student resources and verified campus services at a glance
                    </p>
                  </div>
                  <span className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-skyBrand-50 text-skyBrand-700 border border-skyBrand-100">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                    5 Systems Online
                  </span>
                </div>

                {/* Grid of 5 Compact, Consistent Feature Cards */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
                  {/* 1. STUDENT STAY */}
                  <div
                    onClick={() => setActiveTab('student-stay')}
                    className="group bg-white hover:bg-skyBrand-50/20 rounded-3xl border border-skyBrand-100 hover:border-skyBrand-300 p-6 shadow-xs hover:shadow-lg transition-all duration-200 cursor-pointer flex flex-col justify-between"
                  >
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <div className="w-12 h-12 rounded-2xl bg-skyBrand-50 border border-skyBrand-100 text-skyBrand-600 flex items-center justify-center shadow-xs group-hover:scale-105 group-hover:bg-skyBrand-500 group-hover:text-white transition-all">
                          <Building2 className="w-6 h-6" />
                        </div>
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-skyBrand-50 text-skyBrand-700 border border-skyBrand-100">
                          {accommodations.length} Verified Stays
                        </span>
                      </div>

                      <div className="space-y-1.5">
                        <h3 className="font-heading text-lg font-bold text-navyText group-hover:text-skyBrand-600 transition-colors">
                          Student Stay
                        </h3>
                        <p className="text-xs text-navyText-500 font-medium leading-relaxed">
                          Curated zero-brokerage residences and vetted scholar co-living suites near campus gates.
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 pt-1">
                        <span className="text-[11px] font-semibold bg-emerald-50 text-emerald-700 px-2.5 py-1 rounded-lg border border-emerald-100 font-bold">
                          Zero Brokerage
                        </span>
                        <span className="text-[11px] font-semibold bg-skyBrand-50 text-skyBrand-700 px-2.5 py-1 rounded-lg border border-skyBrand-100">
                          From ₹5,500/mo
                        </span>
                      </div>
                    </div>

                    <div className="pt-6">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setActiveTab('student-stay');
                        }}
                        className="w-full py-2.5 px-4 rounded-xl bg-skyBrand-50 group-hover:bg-skyBrand-500 text-skyBrand-600 group-hover:text-white text-xs font-bold border border-skyBrand-200 group-hover:border-skyBrand-500 transition-all flex items-center justify-between shadow-xs"
                      >
                        <span>View All Stays</span>
                        <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                      </button>
                    </div>
                  </div>

                  {/* 3. DAILY FACILITY */}
                  <div
                    onClick={() => setActiveTab('daily-facility')}
                    className="group bg-white hover:bg-skyBrand-50/20 rounded-3xl border border-skyBrand-100 hover:border-skyBrand-300 p-6 shadow-xs hover:shadow-lg transition-all duration-200 cursor-pointer flex flex-col justify-between"
                  >
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <div className="w-12 h-12 rounded-2xl bg-skyBrand-50 border border-skyBrand-100 text-skyBrand-600 flex items-center justify-center shadow-xs group-hover:scale-105 group-hover:bg-skyBrand-500 group-hover:text-white transition-all">
                          <UtensilsCrossed className="w-6 h-6" />
                        </div>
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-amber-50 text-amber-700 border border-amber-100">
                          {services.length} Services Active
                        </span>
                      </div>

                      <div className="space-y-1.5">
                        <h3 className="font-heading text-lg font-bold text-navyText group-hover:text-skyBrand-600 transition-colors">
                          Daily Facility
                        </h3>
                        <p className="text-xs text-navyText-500 font-medium leading-relaxed">
                          Doorstep meal passes, eco laundry valet, 20L aqua cans, room cleaning & prints.
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 pt-1">
                        <span className="text-[11px] font-semibold bg-skyBrand-50 text-skyBrand-700 px-2.5 py-1 rounded-lg border border-skyBrand-100">
                          Meals & Laundry (4 each)
                        </span>
                        <span className="text-[11px] font-semibold bg-skyBrand-50 text-skyBrand-700 px-2.5 py-1 rounded-lg border border-skyBrand-100">
                          Aqua & Cleaning (4 each)
                        </span>
                      </div>
                    </div>

                    <div className="pt-6">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setActiveTab('daily-facility');
                        }}
                        className="w-full py-2.5 px-4 rounded-xl bg-skyBrand-50 group-hover:bg-skyBrand-500 text-skyBrand-600 group-hover:text-white text-xs font-bold border border-skyBrand-200 group-hover:border-skyBrand-500 transition-all flex items-center justify-between shadow-xs"
                      >
                        <span>Explore Facilities</span>
                        <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                      </button>
                    </div>
                  </div>

                  {/* 4. TRANSPORT */}
                  <div
                    onClick={() => setActiveTab('transport')}
                    className="group bg-white hover:bg-skyBrand-50/20 rounded-3xl border border-skyBrand-100 hover:border-skyBrand-300 p-6 shadow-xs hover:shadow-lg transition-all duration-200 cursor-pointer flex flex-col justify-between"
                  >
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <div className="w-12 h-12 rounded-2xl bg-skyBrand-50 border border-skyBrand-100 text-skyBrand-600 flex items-center justify-center shadow-xs group-hover:scale-105 group-hover:bg-skyBrand-500 group-hover:text-white transition-all">
                          <Navigation2 className="w-6 h-6" />
                        </div>
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-indigo-50 text-indigo-700 border border-indigo-100">
                          Multi-Mode Fare Radar
                        </span>
                      </div>

                      <div className="space-y-1.5">
                        <h3 className="font-heading text-lg font-bold text-navyText group-hover:text-skyBrand-600 transition-colors">
                          Transport
                        </h3>
                        <p className="text-xs text-navyText-500 font-medium leading-relaxed">
                          Enter your destination to compare live fares across Public Transit, Local Meter Auto, Ola, and Rapido.
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 pt-1">
                        <span className="text-[11px] font-semibold bg-skyBrand-50 text-skyBrand-700 px-2.5 py-1 rounded-lg border border-skyBrand-100">
                          Public, Local, Ola &amp; Rapido
                        </span>
                        <span className="text-[11px] font-semibold bg-emerald-50 text-emerald-700 px-2.5 py-1 rounded-lg border border-emerald-100">
                          Cheapest Fare Finder
                        </span>
                      </div>
                    </div>

                    <div className="pt-6">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setActiveTab('transport');
                        }}
                        className="w-full py-2.5 px-4 rounded-xl bg-skyBrand-50 group-hover:bg-skyBrand-500 text-skyBrand-600 group-hover:text-white text-xs font-bold border border-skyBrand-200 group-hover:border-skyBrand-500 transition-all flex items-center justify-between shadow-xs"
                      >
                        <span>Compare Fares &amp; Routes</span>
                        <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                      </button>
                    </div>
                  </div>

                  {/* 5. MY BUDDY */}
                  <div
                    onClick={() => setActiveTab('my-buddy')}
                    className="group bg-white hover:bg-skyBrand-50/20 rounded-3xl border border-skyBrand-100 hover:border-skyBrand-300 p-6 shadow-xs hover:shadow-lg transition-all duration-200 cursor-pointer flex flex-col justify-between"
                  >
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <div className="w-12 h-12 rounded-2xl bg-skyBrand-50 border border-skyBrand-100 text-skyBrand-600 flex items-center justify-center shadow-xs group-hover:scale-105 group-hover:bg-skyBrand-500 group-hover:text-white transition-all">
                          <Sparkles className="w-6 h-6" />
                        </div>
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-skyBrand-50 text-skyBrand-700 border border-skyBrand-100">
                          Copilot Online
                        </span>
                      </div>

                      <div className="space-y-1.5">
                        <h3 className="font-heading text-lg font-bold text-navyText group-hover:text-skyBrand-600 transition-colors">
                          My Buddy
                        </h3>
                        <p className="text-xs text-navyText-500 font-medium leading-relaxed">
                          24/7 AI relocation assistant for rental lease audits, budget tips, and neighborhood advice.
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 pt-1">
                        <span className="text-[11px] font-semibold bg-skyBrand-50 text-skyBrand-700 px-2.5 py-1 rounded-lg border border-skyBrand-100">
                          Lease Auditor
                        </span>
                        <span className="text-[11px] font-semibold bg-skyBrand-50 text-skyBrand-700 px-2.5 py-1 rounded-lg border border-skyBrand-100">
                          Instant Answers
                        </span>
                      </div>
                    </div>

                    <div className="pt-6">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setActiveTab('my-buddy');
                        }}
                        className="w-full py-2.5 px-4 rounded-xl bg-skyBrand-50 group-hover:bg-skyBrand-500 text-skyBrand-600 group-hover:text-white text-xs font-bold border border-skyBrand-200 group-hover:border-skyBrand-500 transition-all flex items-center justify-between shadow-xs"
                      >
                        <span>Open AI Buddy</span>
                        <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                      </button>
                    </div>
                  </div>

                  {/* 6. YOUR CREDENTIALS */}
                  <div
                    onClick={() => setActiveTab('your-credentials')}
                    className="group bg-white hover:bg-skyBrand-50/20 rounded-3xl border border-skyBrand-100 hover:border-skyBrand-300 p-6 shadow-xs hover:shadow-lg transition-all duration-200 cursor-pointer flex flex-col justify-between"
                  >
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <div className="w-12 h-12 rounded-2xl bg-skyBrand-50 border border-skyBrand-100 text-skyBrand-600 flex items-center justify-center shadow-xs group-hover:scale-105 group-hover:bg-skyBrand-500 group-hover:text-white transition-all">
                          <GraduationCap className="w-6 h-6" />
                        </div>
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-100">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                          Verified Scholar
                        </span>
                      </div>

                      <div className="space-y-1.5">
                        <h3 className="font-heading text-lg font-bold text-navyText group-hover:text-skyBrand-600 transition-colors">
                          Your Credentials
                        </h3>
                        <p className="text-xs text-navyText-500 font-medium leading-relaxed">
                          Digital university matriculation pass, Christ University B.Tech CSE, and roommate matrix.
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 pt-1">
                        <span className="text-[11px] font-semibold bg-skyBrand-50 text-skyBrand-700 px-2.5 py-1 rounded-lg border border-skyBrand-100">
                          Batch 2026
                        </span>
                        <span className="text-[11px] font-semibold bg-skyBrand-50 text-skyBrand-700 px-2.5 py-1 rounded-lg border border-skyBrand-100">
                          Roommate Match 94%
                        </span>
                      </div>
                    </div>

                    <div className="pt-6">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setActiveTab('your-credentials');
                        }}
                        className="w-full py-2.5 px-4 rounded-xl bg-skyBrand-50 group-hover:bg-skyBrand-500 text-skyBrand-600 group-hover:text-white text-xs font-bold border border-skyBrand-200 group-hover:border-skyBrand-500 transition-all flex items-center justify-between shadow-xs"
                      >
                        <span>View All Credentials</span>
                        <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}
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
            <button
              onClick={() => setActiveTab('transport')}
              className="hover:text-skyBrand-600 transition-colors"
            >
              Night Safety Corridor
            </button>
            <button
              onClick={() => setActiveTab('student-stay')}
              className="hover:text-skyBrand-600 transition-colors"
            >
              Student Stay
            </button>
            <button
              onClick={() => setActiveTab('your-credentials')}
              className="hover:text-skyBrand-600 transition-colors"
            >
              Your Credentials
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
