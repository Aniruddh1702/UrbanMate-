'use client';

import React, { useState, useEffect } from 'react';
import {
  AccommodationListingDTO,
  AccommodationType,
  TargetGender,
  Amenity,
} from '@urbanmate/shared';
import { api } from '../../lib/api';
import AccommodationCard from './AccommodationCard';
import ComparisonModal from './ComparisonModal';
import { Search, Scale, RefreshCw, AlertCircle, Building2, MapPin } from 'lucide-react';

const SAMPLE_LISTINGS: AccommodationListingDTO[] = [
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
    title: 'Ivy Haven - Girls Luxury PG & Co-Living',
    description: 'Safe, biometric-access gated community with night security, female warden, in-house cafeteria offering home-style thali, and library.',
    type: AccommodationType.PG,
    targetGender: TargetGender.GIRLS,
    cityId: 'city-blr',
    locality: 'HSR Layout Sector 1',
    address: '210, 19th Main, HSR Layout Sector 1, Bengaluru',
    location: { type: 'Point', coordinates: [77.6412, 12.9121] },
    pricing: {
      singleOccupancyPrice: 18000,
      doubleOccupancyPrice: 12500,
      tripleOccupancyPrice: 9800,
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
    ],
    images: [
      {
        url: 'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=800&q=80',
        isVerified: true,
      },
    ],
    isVerified: true,
    isActive: true,
    averageRating: 4.9,
    reviewCount: 45,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'sample-pg-4',
    ownerId: 'owner-4',
    title: 'UrbanNest Student Flats & Private Studios',
    description: 'Fully furnished budget-friendly student apartments with shared modern kitchen, high-speed WiFi, no curfews, and flexible lease terms.',
    type: AccommodationType.SHARED_FLAT,
    targetGender: TargetGender.CO_ED,
    cityId: 'city-blr',
    locality: 'Indiranagar 100ft Road',
    address: '52, 12th Main Rd, Indiranagar, Bengaluru',
    location: { type: 'Point', coordinates: [77.6408, 12.9719] },
    pricing: {
      singleOccupancyPrice: 19500,
      doubleOccupancyPrice: 13500,
      tripleOccupancyPrice: 10500,
      securityDeposit: 20000,
      noticePeriodDays: 45,
      electricityChargesExtra: true,
    },
    amenities: [
      Amenity.WIFI,
      Amenity.POWER_BACKUP,
      Amenity.AC,
      Amenity.LAUNDRY,
      Amenity.WATER_PURIFIER,
      Amenity.CCTV,
    ],
    images: [
      {
        url: 'https://images.unsplash.com/photo-1540518614846-7ede433c4ef3?auto=format&fit=crop&w=800&q=80',
        isVerified: true,
      },
    ],
    isVerified: true,
    isActive: true,
    averageRating: 4.7,
    reviewCount: 14,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
];

export default function AccommodationExplorer() {
  const [listings, setListings] = useState<AccommodationListingDTO[]>(SAMPLE_LISTINGS);
  const [loading, setLoading] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedGender, setSelectedGender] = useState<string>('all');
  const [maxRent, setMaxRent] = useState<number>(30000);
  const [filterMeals, setFilterMeals] = useState<boolean>(false);
  const [filterAC, setFilterAC] = useState<boolean>(false);
  const [filterPowerBackup, setFilterPowerBackup] = useState<boolean>(false);

  // Comparison State
  const [comparedListings, setComparedListings] = useState<AccommodationListingDTO[]>([]);
  const [isCompareModalOpen, setIsCompareModalOpen] = useState<boolean>(false);

  // Saved / Bookmark IDs
  const [savedIds, setSavedIds] = useState<Set<string>>(new Set());

  // Contact / Detail State
  const [selectedListingDetail, setSelectedListingDetail] = useState<AccommodationListingDTO | null>(null);

  // Fetch listings from backend if available
  const fetchBackendListings = async () => {
    setLoading(true);
    try {
      const data = await api.accommodations.search();
      if (data && data.length > 0) {
        setListings(data);
      }
    } catch {
      // Graceful fallback to SAMPLE_LISTINGS
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBackendListings();
  }, []);

  // Filter listings locally
  const filteredListings = listings.filter((item) => {
    // Search query matching title, locality, or address
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matches =
        item.title.toLowerCase().includes(q) ||
        (item.locality && item.locality.toLowerCase().includes(q)) ||
        (item.address && item.address.toLowerCase().includes(q));
      if (!matches) return false;
    }

    // Gender filter
    if (selectedGender !== 'all' && item.targetGender !== selectedGender) {
      return false;
    }

    // Budget filter
    const minItemRent =
      item.pricing?.tripleOccupancyPrice ||
      item.pricing?.doubleOccupancyPrice ||
      item.pricing?.singleOccupancyPrice ||
      0;
    if (minItemRent > maxRent) return false;

    // Amenities
    if (filterMeals && !item.amenities?.includes(Amenity.FOOD_INCLUDED)) return false;
    if (filterAC && !item.amenities?.includes(Amenity.AC)) return false;
    if (filterPowerBackup && !item.amenities?.includes(Amenity.POWER_BACKUP)) return false;

    return true;
  });

  // Toggle compare item
  const handleToggleCompare = (listing: AccommodationListingDTO) => {
    setComparedListings((prev) => {
      const exists = prev.some((l) => l.id === listing.id);
      if (exists) {
        return prev.filter((l) => l.id !== listing.id);
      }
      if (prev.length >= 4) {
        alert('You can compare a maximum of 4 accommodations at a time.');
        return prev;
      }
      return [...prev, listing];
    });
  };

  // Toggle save
  const handleToggleSave = async (listingId: string) => {
    setSavedIds((prev) => {
      const next = new Set(prev);
      if (next.has(listingId)) {
        next.delete(listingId);
        api.saved.remove('accommodation', listingId).catch(() => {});
      } else {
        next.add(listingId);
        api.saved.save('accommodation', listingId).catch(() => {});
      }
      return next;
    });
  };

  return (
    <section id="accommodations" className="py-12 bg-[#FBF9F5] scroll-mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#0D4744]/10 text-[#0D4744] text-xs font-semibold mb-2">
              <Building2 className="w-3.5 h-3.5" />
              Verified Student Accommodations
            </div>
            <h2 className="text-3xl font-extrabold text-[#1A1A1A] tracking-tight">
              Curated PGs, Hostels & Student Flats
            </h2>
            <p className="text-stone-600 text-sm mt-1">
              Zero brokerage, campus-proximity verified, with side-by-side comparison.
            </p>
          </div>

          {/* Quick Stats or Status */}
          <div className="flex items-center gap-3">
            <span className="text-xs font-semibold text-stone-500 bg-white px-3 py-1.5 rounded-lg border border-[#E9E3D5] shadow-sm">
              Showing <span className="text-[#0D4744] font-bold">{filteredListings.length}</span> verified options
            </span>
            <button
              onClick={fetchBackendListings}
              disabled={loading}
              className="p-2 text-stone-600 bg-white hover:bg-stone-50 rounded-lg border border-[#E9E3D5] shadow-sm transition-colors"
              title="Refresh listings"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            </button>
          </div>
        </div>

        {/* Filters Toolbar */}
        <div className="bg-white border border-[#E9E3D5] rounded-2xl p-4 shadow-sm mb-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {/* Search Input */}
            <div className="relative md:col-span-1">
              <Search className="absolute left-3 top-3 w-4 h-4 text-stone-400" />
              <input
                type="text"
                placeholder="Search campus, area, or PG name..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-stone-300 focus:border-[#0D4744] focus:ring-1 focus:ring-[#0D4744] outline-none"
              />
            </div>

            {/* Gender Allowed Filter */}
            <div className="flex items-center gap-1.5 bg-[#FBF9F5] p-1 rounded-xl border border-[#E9E3D5]">
              {[
                { id: 'all', label: 'All' },
                { id: TargetGender.BOYS, label: 'Boys' },
                { id: TargetGender.GIRLS, label: 'Girls' },
                { id: TargetGender.CO_ED, label: 'Co-Living' },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setSelectedGender(tab.id)}
                  className={`flex-1 py-1.5 text-xs font-semibold rounded-lg transition-all ${
                    selectedGender === tab.id
                      ? 'bg-[#0D4744] text-white shadow-sm'
                      : 'text-stone-600 hover:text-stone-900'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* Budget Slider */}
            <div className="flex flex-col justify-center px-2">
              <div className="flex justify-between items-center text-xs mb-1">
                <span className="text-stone-500 font-medium">Max Budget:</span>
                <span className="font-bold text-[#0D4744]">₹{maxRent.toLocaleString('en-IN')}/mo</span>
              </div>
              <input
                type="range"
                min={6000}
                max={35000}
                step={1000}
                value={maxRent}
                onChange={(e) => setMaxRent(Number(e.target.value))}
                className="w-full accent-[#0D4744] cursor-pointer"
              />
            </div>

            {/* Amenity Checkbox Chips */}
            <div className="flex items-center gap-2 flex-wrap justify-end">
              <button
                type="button"
                onClick={() => setFilterMeals((prev) => !prev)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-xl border transition-all ${
                  filterMeals
                    ? 'bg-[#E06D3B] text-white border-[#E06D3B]'
                    : 'bg-[#FBF9F5] text-stone-600 border-[#E9E3D5] hover:border-stone-400'
                }`}
              >
                Food / Mess
              </button>
              <button
                type="button"
                onClick={() => setFilterAC((prev) => !prev)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-xl border transition-all ${
                  filterAC
                    ? 'bg-[#0D4744] text-white border-[#0D4744]'
                    : 'bg-[#FBF9F5] text-stone-600 border-[#E9E3D5] hover:border-stone-400'
                }`}
              >
                AC Rooms
              </button>
              <button
                type="button"
                onClick={() => setFilterPowerBackup((prev) => !prev)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-xl border transition-all ${
                  filterPowerBackup
                    ? 'bg-[#0D4744] text-white border-[#0D4744]'
                    : 'bg-[#FBF9F5] text-stone-600 border-[#E9E3D5] hover:border-stone-400'
                }`}
              >
                Power Backup
              </button>
            </div>
          </div>
        </div>

        {/* Listings Grid */}
        {filteredListings.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredListings.map((listing) => (
              <AccommodationCard
                key={listing.id}
                listing={listing}
                isCompared={comparedListings.some((l) => l.id === listing.id)}
                isSaved={savedIds.has(listing.id)}
                onToggleCompare={handleToggleCompare}
                onToggleSave={handleToggleSave}
                onViewDetails={(item) => setSelectedListingDetail(item)}
              />
            ))}
          </div>
        ) : (
          <div className="bg-white border border-[#E9E3D5] rounded-2xl p-12 text-center max-w-md mx-auto">
            <AlertCircle className="w-10 h-10 text-stone-400 mx-auto mb-3" />
            <h3 className="font-bold text-[#1A1A1A] text-lg mb-1">No accommodations matched</h3>
            <p className="text-xs text-stone-500 mb-4">
              Try adjusting your budget slider or clearing specific amenity filters to see more results.
            </p>
            <button
              onClick={() => {
                setSearchQuery('');
                setSelectedGender('all');
                setMaxRent(35000);
                setFilterMeals(false);
                setFilterAC(false);
                setFilterPowerBackup(false);
              }}
              className="px-4 py-2 bg-[#0D4744] text-white text-xs font-bold rounded-lg hover:bg-[#093533] transition-colors"
            >
              Reset Filters
            </button>
          </div>
        )}

        {/* Sticky Comparison Dock (Shows when at least 1 listing is checked for comparison) */}
        {comparedListings.length > 0 && (
          <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-40 bg-[#1A1A1A] text-white px-6 py-3.5 rounded-2xl shadow-2xl flex items-center gap-6 border border-stone-700 animate-slideUp">
            <div className="flex items-center gap-3">
              <Scale className="w-5 h-5 text-[#E06D3B]" />
              <div>
                <span className="text-xs font-bold block">
                  {comparedListings.length} of 4 Selected
                </span>
                <span className="text-[10px] text-stone-400">
                  Ready for side-by-side evaluation
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => setComparedListings([])}
                className="text-xs text-stone-400 hover:text-white px-3 py-1.5 transition-colors"
              >
                Clear
              </button>
              <button
                onClick={() => setIsCompareModalOpen(true)}
                className="bg-[#E06D3B] hover:bg-[#c95d2d] text-white font-bold text-xs px-5 py-2 rounded-xl transition-colors shadow-md"
              >
                Compare Now
              </button>
            </div>
          </div>
        )}

        {/* Side-by-Side Comparison Modal */}
        <ComparisonModal
          isOpen={isCompareModalOpen}
          onClose={() => setIsCompareModalOpen(false)}
          listings={comparedListings}
          onRemoveListing={(id) =>
            setComparedListings((prev) => prev.filter((l) => l.id !== id))
          }
          onContactListing={(item) => {
            alert(`Direct owner inquiry initialized for: ${item.title}. Zero brokerage guaranteed.`);
          }}
        />

        {/* Comprehensive Listing Details Inspection Modal */}
        {selectedListingDetail && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fadeIn">
            <div className="bg-white rounded-3xl border border-[#E8E4DC] max-w-2xl w-full shadow-2xl overflow-hidden max-h-[92vh] flex flex-col">
              {/* Modal Header */}
              <div className="relative h-56 w-full bg-stone-200 shrink-0">
                <img
                  src={selectedListingDetail.images?.[0]?.url || 'https://images.unsplash.com/photo-1555854877-bab0e564b8d5'}
                  alt={selectedListingDetail.title}
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />
                <button
                  onClick={() => setSelectedListingDetail(null)}
                  className="absolute top-4 right-4 p-2 rounded-full bg-black/50 text-white hover:bg-black/75 transition backdrop-blur-md"
                >
                  ✕
                </button>
                <div className="absolute bottom-4 left-4 right-4 text-white">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider bg-[#0D4744] text-white">
                      {selectedListingDetail.targetGender === TargetGender.BOYS
                        ? 'Boys Only'
                        : selectedListingDetail.targetGender === TargetGender.GIRLS
                        ? 'Girls Only'
                        : 'Co-Living'}
                    </span>
                    <span className="text-xs font-bold text-amber-300">
                      ★ {selectedListingDetail.averageRating.toFixed(1)} ({selectedListingDetail.reviewCount} reviews)
                    </span>
                    <span className="text-xs font-semibold text-emerald-300">
                      100% Zero Brokerage
                    </span>
                  </div>
                  <h3 className="font-extrabold text-lg text-white">
                    {selectedListingDetail.title}
                  </h3>
                  <p className="text-xs text-stone-300 flex items-center gap-1 mt-0.5">
                    <MapPin className="w-3 h-3 text-[#E06D3B]" />
                    {selectedListingDetail.address}
                  </p>
                </div>
              </div>

              {/* Modal Body */}
              <div className="p-6 overflow-y-auto space-y-5">
                {/* Description */}
                <div>
                  <h4 className="text-xs font-extrabold uppercase tracking-wider text-[#636363] mb-1.5">
                    Property Description & Campus Proximity
                  </h4>
                  <p className="text-xs text-[#2E2E2E] leading-relaxed">
                    {selectedListingDetail.description}
                  </p>
                </div>

                {/* Transparent Pricing Matrix */}
                <div className="bg-[#FAF8F3] border border-[#E8E4DC] rounded-2xl p-4">
                  <h4 className="text-xs font-extrabold uppercase tracking-wider text-[#0D4744] mb-3 flex items-center justify-between">
                    <span>Verified Pricing Schedule</span>
                    <span className="text-[10px] font-semibold text-stone-500">Notice: {selectedListingDetail.pricing?.noticePeriodDays || 30} Days</span>
                  </h4>
                  <div className="grid grid-cols-3 gap-3 text-center mb-3">
                    <div className="bg-white p-2.5 rounded-xl border border-[#E8E4DC]">
                      <span className="text-[10px] text-[#636363] block font-semibold">Single Room</span>
                      <span className="text-sm font-black text-[#1A1A1A]">
                        {selectedListingDetail.pricing?.singleOccupancyPrice
                          ? `₹${selectedListingDetail.pricing.singleOccupancyPrice.toLocaleString()}`
                          : 'N/A'}
                      </span>
                    </div>
                    <div className="bg-white p-2.5 rounded-xl border border-[#0D4744] ring-1 ring-[#0D4744]/20">
                      <span className="text-[10px] text-[#0D4744] block font-extrabold">Double Sharing</span>
                      <span className="text-sm font-black text-[#0D4744]">
                        {selectedListingDetail.pricing?.doubleOccupancyPrice
                          ? `₹${selectedListingDetail.pricing.doubleOccupancyPrice.toLocaleString()}`
                          : 'N/A'}
                      </span>
                    </div>
                    <div className="bg-white p-2.5 rounded-xl border border-[#E8E4DC]">
                      <span className="text-[10px] text-[#636363] block font-semibold">Triple Sharing</span>
                      <span className="text-sm font-black text-[#1A1A1A]">
                        {selectedListingDetail.pricing?.tripleOccupancyPrice
                          ? `₹${selectedListingDetail.pricing.tripleOccupancyPrice.toLocaleString()}`
                          : 'N/A'}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center justify-between text-xs text-[#636363] pt-2 border-t border-[#E8E4DC]">
                    <span>Refundable Deposit: <strong>₹{selectedListingDetail.pricing?.securityDeposit?.toLocaleString() || '10,000'}</strong></span>
                    <span>Electricity: <strong>{selectedListingDetail.pricing?.electricityChargesExtra ? 'As per meter' : 'Included in rent'}</strong></span>
                  </div>
                </div>

                {/* Verified Amenities Grid */}
                <div>
                  <h4 className="text-xs font-extrabold uppercase tracking-wider text-[#636363] mb-2">
                    Verified Inclusions & Amenities
                  </h4>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {selectedListingDetail.amenities?.map((am, i) => (
                      <div
                        key={i}
                        className="flex items-center gap-1.5 p-2 rounded-xl bg-white border border-[#E8E4DC] text-xs font-semibold text-[#1A1A1A]"
                      >
                        <span className="text-emerald-600 font-bold">✓</span>
                        <span className="truncate">{am.replace(/_/g, ' ')}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Physical Inspection Assurance */}
                <div className="flex items-start gap-3 p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-950 text-xs">
                  <span className="text-lg">🛡️</span>
                  <div>
                    <h5 className="font-extrabold mb-0.5">Physical Campus Verification Passed</h5>
                    <p className="text-emerald-800 leading-relaxed text-[11px]">
                      Inspected by UrbanMate senior student ambassadors. Fire safety protocols, working CCTV cameras, and purified water testing verified.
                    </p>
                  </div>
                </div>
              </div>

              {/* Modal Footer Actions */}
              <div className="p-4 bg-[#FAF8F3] border-t border-[#E8E4DC] flex items-center justify-between gap-3">
                <button
                  onClick={() => {
                    handleToggleSave(selectedListingDetail.id);
                  }}
                  className={`px-4 py-2.5 rounded-xl text-xs font-bold border transition ${
                    savedIds.has(selectedListingDetail.id)
                      ? 'bg-rose-50 text-rose-600 border-rose-300'
                      : 'bg-white text-[#1A1A1A] border-[#E8E4DC] hover:bg-stone-50'
                  }`}
                >
                  {savedIds.has(selectedListingDetail.id) ? 'Saved in Hub ♥' : 'Save to Hub'}
                </button>

                <div className="flex items-center gap-2">
                  <a
                    href={`https://wa.me/?text=Hi,%20I%20am%20inquiring%20about%20booking%20a%20visit%20for%20${encodeURIComponent(selectedListingDetail.title)}%20via%20UrbanMate`}
                    target="_blank"
                    rel="noreferrer"
                    className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-sm transition"
                  >
                    WhatsApp Warden
                  </a>
                  <button
                    onClick={() => {
                      alert(`Free visit scheduled for ${selectedListingDetail.title}! A senior student buddy will meet you at the gate.`);
                      setSelectedListingDetail(null);
                    }}
                    className="px-5 py-2.5 rounded-xl bg-[#0D4744] hover:bg-[#093533] text-white text-xs font-bold shadow-md transition"
                  >
                    Schedule Free Visit
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
