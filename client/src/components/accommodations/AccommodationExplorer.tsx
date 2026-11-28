'use client';

import React, { useState, useMemo } from 'react';
import { 
  SlidersHorizontal, 
  X, 
  MapPin, 
  ShieldCheck, 
  Phone, 
  MessageCircle, 
  Check, 
  Bookmark
} from 'lucide-react';
import { AccommodationListingDTO, Amenity, TargetGender, AccommodationType } from '@urbanmate/shared';
import AccommodationCard from './AccommodationCard';
import ComparisonModal from './ComparisonModal';

// Robust fallback listings in case prop is initially empty
const DEFAULT_FALLBACK_ACCOMMODATIONS: AccommodationListingDTO[] = [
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

interface AccommodationExplorerProps {
  initialListings: AccommodationListingDTO[];
  savedIds: string[];
  onToggleSave: (id: string) => void;
  selectedCollegeName?: string;
}

export default function AccommodationExplorer({
  initialListings,
  savedIds,
  onToggleSave,
  selectedCollegeName = 'Christ University',
}: AccommodationExplorerProps) {
  // Use robust data source
  const sourceListings = useMemo(() => {
    return initialListings && initialListings.length > 0
      ? initialListings
      : DEFAULT_FALLBACK_ACCOMMODATIONS;
  }, [initialListings]);

  // Detail Modal State
  const [inspectedListing, setInspectedListing] = useState<AccommodationListingDTO | null>(null);

  // Comparison State
  const [comparingListings, setComparingListings] = useState<AccommodationListingDTO[]>([]);
  const [showComparisonModal, setShowComparisonModal] = useState<boolean>(false);

  const handleToggleCompare = (listing: AccommodationListingDTO) => {
    setComparingListings((prev) => {
      const exists = prev.some((l) => l.id === listing.id);
      if (exists) {
        return prev.filter((l) => l.id !== listing.id);
      }
      if (prev.length >= 3) {
        alert('You can compare a maximum of 3 student residences at once.');
        return prev;
      }
      return [...prev, listing];
    });
  };

  return (
    <div className="space-y-6">
      {/* Clean Results Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2">
        <div>
          <h2 className="font-heading text-xl sm:text-2xl font-extrabold text-navyText">
            Curated Student Stays &amp; Verified Residences
          </h2>
          <p className="text-xs text-navyText-500 font-medium mt-0.5">
            Showing <strong className="text-skyBrand-600 font-extrabold">{sourceListings.length}</strong> zero-brokerage residences near {selectedCollegeName}
          </p>
        </div>

        {comparingListings.length > 0 && (
          <button
            onClick={() => setShowComparisonModal(true)}
            className="flex items-center gap-2 px-4 py-2 bg-skyBrand-500 text-white rounded-2xl text-xs font-bold shadow-sky-soft hover:bg-skyBrand-600 transition-colors self-start sm:self-auto"
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            <span>Compare ({comparingListings.length}/3)</span>
          </button>
        )}
      </div>

      {/* Residences Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {sourceListings.map((listing) => (
          <AccommodationCard
            key={listing.id}
            listing={listing}
            isSaved={savedIds.includes(listing.id)}
            onToggleSave={onToggleSave}
            onSelect={setInspectedListing}
            onCompareToggle={handleToggleCompare}
            isComparing={comparingListings.some((c) => c.id === listing.id)}
          />
        ))}
      </div>

      {/* Side-by-Side Comparison Modal */}
      {showComparisonModal && (
        <ComparisonModal
          listings={comparingListings}
          onClose={() => setShowComparisonModal(false)}
          onRemove={(id) => setComparingListings((prev) => prev.filter((l) => l.id !== id))}
        />
      )}

      {/* Detailed Listing Modal */}
      {inspectedListing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-navyText/60 backdrop-blur-md animate-in fade-in duration-200">
          <div className="bg-white border border-skyBrand-100 rounded-3xl shadow-modal-serko max-w-4xl w-full max-h-[92vh] flex flex-col overflow-hidden">
            {/* Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-skyBrand-100 bg-skyBrand-50/50">
              <div className="flex items-center gap-3">
                <span className="serko-pill bg-skyBrand-100 text-skyBrand-700 text-[10px] font-bold">
                  {inspectedListing.targetGender.toUpperCase()} STAY
                </span>
                {inspectedListing.isVerified && (
                  <span className="serko-pill bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px]">
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" /> Verified by UrbanMate
                  </span>
                )}
              </div>
              <button
                onClick={() => setInspectedListing(null)}
                className="p-1.5 text-navyText-400 hover:text-navyText hover:bg-skyBrand-100 rounded-xl transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Scrollable Content */}
            <div className="overflow-y-auto p-6 space-y-6">
              {/* Photo Showcase */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3 rounded-2xl overflow-hidden">
                <div className="md:col-span-2 h-64 md:h-80 bg-skyBrand-50">
                  <img
                    src={inspectedListing.images?.[0]?.url || 'https://images.unsplash.com/photo-1555854877-bab0e564b8d5?auto=format&fit=crop&w=800&q=80'}
                    alt={inspectedListing.title}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="flex flex-col gap-3 h-64 md:h-80">
                  <div className="h-1/2 bg-skyBrand-50 rounded-2xl overflow-hidden">
                    <img
                      src={inspectedListing.images?.[1]?.url || 'https://images.unsplash.com/photo-1595526114035-0d45ed16cfbf?auto=format&fit=crop&w=600&q=80'}
                      alt="Room Interior"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="h-1/2 bg-skyBrand-50 rounded-2xl overflow-hidden">
                    <img
                      src={inspectedListing.images?.[2]?.url || 'https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?auto=format&fit=crop&w=600&q=80'}
                      alt="Common Area"
                      className="w-full h-full object-cover"
                    />
                  </div>
                </div>
              </div>

              {/* Title & Location */}
              <div>
                <div className="flex items-center gap-1.5 text-xs text-navyText-500 mb-1 font-semibold">
                  <MapPin className="w-3.5 h-3.5 text-skyBrand-500" />
                  <span>{inspectedListing.address || inspectedListing.locality}</span>
                </div>
                <h1 className="font-heading text-2xl md:text-3xl font-extrabold text-navyText mb-2">
                  {inspectedListing.title}
                </h1>
                <p className="text-xs text-navyText-600 leading-relaxed font-medium">
                  {inspectedListing.description}
                </p>
              </div>

              {/* Tariff Matrix */}
              <div className="p-5 bg-skyBrand-50/60 rounded-3xl border border-skyBrand-100 space-y-3">
                <h3 className="font-heading font-bold text-sm text-navyText">Room Occupancy &amp; Tariffs</h3>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="p-3.5 bg-white rounded-2xl border border-skyBrand-100 shadow-2xs">
                    <span className="text-[10px] uppercase font-bold text-navyText-400 block">Single Occupancy</span>
                    <span className="font-heading text-lg font-extrabold text-navyText">
                      ₹{inspectedListing.pricing?.singleOccupancyPrice?.toLocaleString('en-IN') || '14,500'}
                    </span>
                    <span className="text-[11px] text-navyText-500 block">/month</span>
                  </div>
                  <div className="p-3.5 bg-white rounded-2xl border border-skyBrand-100 shadow-2xs">
                    <span className="text-[10px] uppercase font-bold text-navyText-400 block">Double Sharing</span>
                    <span className="font-heading text-lg font-extrabold text-navyText">
                      ₹{inspectedListing.pricing?.doubleOccupancyPrice?.toLocaleString('en-IN') || '9,500'}
                    </span>
                    <span className="text-[11px] text-navyText-500 block">/month</span>
                  </div>
                  <div className="p-3.5 bg-white rounded-2xl border border-skyBrand-100 shadow-2xs">
                    <span className="text-[10px] uppercase font-bold text-navyText-400 block">Triple Sharing</span>
                    <span className="font-heading text-lg font-extrabold text-navyText">
                      {inspectedListing.pricing?.tripleOccupancyPrice
                        ? `₹${inspectedListing.pricing.tripleOccupancyPrice.toLocaleString('en-IN')}`
                        : 'Unavailable'}
                    </span>
                    <span className="text-[11px] text-navyText-500 block">/month</span>
                  </div>
                </div>

                <div className="pt-3 border-t border-skyBrand-100 flex flex-wrap items-center gap-6 text-xs text-navyText-600">
                  <div>
                    <span className="text-navyText-400 font-medium">Security Deposit:</span>{' '}
                    <span className="font-bold text-navyText">₹{inspectedListing.pricing?.securityDeposit?.toLocaleString('en-IN') || '15,000'}</span>
                  </div>
                  <div>
                    <span className="text-navyText-400 font-medium">Notice Period:</span>{' '}
                    <span className="font-bold text-navyText">{inspectedListing.pricing?.noticePeriodDays || 30} Days</span>
                  </div>
                </div>
              </div>

              {/* Verified Facilities */}
              <div>
                <h3 className="font-heading font-bold text-sm text-navyText mb-2">Verified Facilities</h3>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                  {inspectedListing.amenities?.map((amenity) => (
                    <div key={amenity} className="flex items-center gap-2 text-xs font-semibold text-navyText-700 p-2.5 bg-skyBrand-50/60 rounded-xl border border-skyBrand-100">
                      <Check className="w-3.5 h-3.5 text-skyBrand-500" />
                      <span className="capitalize">{String(amenity).replace('_', ' ')}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="px-6 py-4 border-t border-skyBrand-100 bg-skyBrand-50/50 flex items-center justify-between">
              <button
                onClick={() => onToggleSave(inspectedListing.id)}
                className={`flex items-center gap-1.5 px-4 py-2.5 rounded-2xl text-xs font-bold border transition-colors ${
                  savedIds.includes(inspectedListing.id)
                    ? 'bg-skyBrand-500 text-white border-skyBrand-500'
                    : 'bg-white border-skyBrand-200 text-navyText-700 hover:border-skyBrand-400'
                }`}
              >
                <Bookmark className="w-4 h-4" />
                <span>{savedIds.includes(inspectedListing.id) ? 'Saved' : 'Save Stay'}</span>
              </button>

              <div className="flex items-center gap-2">
                <a
                  href="tel:+919876543210"
                  className="flex items-center gap-1.5 px-4 py-2.5 rounded-2xl bg-white border border-skyBrand-200 text-navyText-700 hover:bg-skyBrand-50 text-xs font-bold transition-colors"
                >
                  <Phone className="w-3.5 h-3.5" />
                  <span>Call Warden</span>
                </a>

                <a
                  href={`https://wa.me/919876543210?text=Hi%2C%20I%20am%20inquiring%20about%20${encodeURIComponent(inspectedListing.title)}%20via%20UrbanMate.`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1.5 px-4 py-2.5 rounded-2xl bg-emerald-500 text-white text-xs font-bold hover:bg-emerald-600 transition-colors shadow-sm"
                >
                  <MessageCircle className="w-3.5 h-3.5" />
                  <span>Chat on WhatsApp</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
