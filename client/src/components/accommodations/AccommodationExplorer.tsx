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
import { Crown, Search, Scale, RefreshCw, AlertCircle, Building2, MapPin, X, Check, Award, SlidersHorizontal } from 'lucide-react';

const SAMPLE_LISTINGS: AccommodationListingDTO[] = [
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
    title: 'Zolo Scholar - Gentlemen Residency (5 Min stroll to Campus Portal 1)',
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
  {
    id: 'sample-pg-3',
    ownerId: 'owner-3',
    title: 'Oxford Elite Ladies Residence (Dedicated Study Chambers & High Security)',
    description: 'Ladies-only luxury accommodation with biometric fingerprint entry, uninterrupted power generator, attached marble bathrooms, and nutritionist-curated gourmet dining.',
    type: AccommodationType.HOSTEL,
    targetGender: TargetGender.GIRLS,
    cityId: 'city-blr',
    locality: 'Tavarekere Main Road',
    address: '22/3, Tavarekere Main Road, BTM 1st Stage, Bengaluru',
    location: { type: 'Point', coordinates: [77.6152, 12.9288] },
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
      Amenity.POWER_BACKUP,
      Amenity.FOOD_INCLUDED,
      Amenity.AC,
      Amenity.CCTV,
      Amenity.WATER_PURIFIER,
    ],
    images: [
      {
        url: 'https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?auto=format&fit=crop&w=800&q=80',
        isVerified: true,
      },
    ],
    isVerified: true,
    isActive: true,
    averageRating: 4.9,
    reviewCount: 41,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
];

export default function AccommodationExplorer() {
  const [listings, setListings] = useState<AccommodationListingDTO[]>(SAMPLE_LISTINGS);
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedGender, setSelectedGender] = useState<string>('all');
  const [maxRent, setMaxRent] = useState<number>(35000);
  const [filterMeals, setFilterMeals] = useState<boolean>(false);
  const [filterAC, setFilterAC] = useState<boolean>(false);
  const [filterPowerBackup, setFilterPowerBackup] = useState<boolean>(false);

  // Compare & Saved States
  const [comparedListings, setComparedListings] = useState<AccommodationListingDTO[]>([]);
  const [isCompareModalOpen, setIsCompareModalOpen] = useState(false);
  const [savedIds, setSavedIds] = useState<Set<string>>(new Set());
  const [selectedListingDetail, setSelectedListingDetail] = useState<AccommodationListingDTO | null>(null);

  const fetchBackendListings = async () => {
    setLoading(true);
    try {
      const res = await api.accommodations.search({ limit: 20 });
      if (res && res.length > 0) {
        setListings(res);
      }
    } catch (e) {
      // Preserve sample listings
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBackendListings();
  }, []);

  const handleToggleCompare = (item: AccommodationListingDTO) => {
    setComparedListings((prev) => {
      const exists = prev.some((l) => l.id === item.id);
      if (exists) {
        return prev.filter((l) => l.id !== item.id);
      }
      if (prev.length >= 4) {
        alert('A maximum of 4 estates may be compared simultaneously in the salon.');
        return prev;
      }
      return [...prev, item];
    });
  };

  const handleToggleSave = (listingId: string) => {
    setSavedIds((prev) => {
      const next = new Set(prev);
      if (next.has(listingId)) {
        next.delete(listingId);
      } else {
        next.add(listingId);
      }
      return next;
    });
  };

  const filteredListings = listings.filter((item) => {
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const match =
        item.title.toLowerCase().includes(q) ||
        item.locality?.toLowerCase().includes(q) ||
        item.address?.toLowerCase().includes(q);
      if (!match) return false;
    }

    if (selectedGender !== 'all' && item.targetGender !== selectedGender) {
      return false;
    }

    const lowestPrice =
      item.pricing?.tripleOccupancyPrice ||
      item.pricing?.doubleOccupancyPrice ||
      item.pricing?.singleOccupancyPrice ||
      0;
    if (lowestPrice > maxRent) {
      return false;
    }

    if (filterMeals && !item.amenities?.includes(Amenity.FOOD_INCLUDED)) {
      return false;
    }
    if (filterAC && !item.amenities?.includes(Amenity.AC)) {
      return false;
    }
    if (filterPowerBackup && !item.amenities?.includes(Amenity.POWER_BACKUP)) {
      return false;
    }

    return true;
  });

  return (
    <section id="accommodations" className="py-6 bg-[#FAF8F5] text-oxford-DEFAULT font-sans">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        {/* Regal Header Banner */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 gap-4 border-b border-gold-DEFAULT/25 pb-5">
          <div>
            <div className="flex items-center gap-2 font-display text-[11px] text-gold-DEFAULT mb-1 uppercase tracking-widest font-bold">
              <Crown className="w-4 h-4" />
              <span>THE GRAND RESIDENCE LEDGER // ZERO BROKERAGE</span>
            </div>
            <h2 className="text-3xl font-serif font-bold tracking-tight text-oxford-DEFAULT">
              Sovereign Student Estates & PGs
            </h2>
            <p className="font-serif-italic text-sm text-stone-600 mt-1">
              Hand-inspected collegiate residences with verified Single, Double, and Triple tariff schedules.
            </p>
          </div>

          <div className="flex items-center gap-3 font-display text-xs">
            <span className="royal-crest-tag">
              CURATED ESTATES: <strong className="text-oxford-DEFAULT">{filteredListings.length}</strong>
            </span>
            <button
              type="button"
              onClick={fetchBackendListings}
              disabled={loading}
              className="p-2 border border-gold-DEFAULT/30 bg-white hover:border-gold-DEFAULT text-oxford-DEFAULT transition-colors rounded-sm shadow-xs"
              title="Refresh ledger archive"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            </button>
          </div>
        </div>

        {/* Refined Gilded Filter Ribbon */}
        <div className="royal-card p-5 mb-8 rounded-sm bg-white">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-center font-display text-xs">
            {/* Search Input */}
            <div className="relative">
              <Search className="absolute left-3 top-3 w-4 h-4 text-gold-DEFAULT" />
              <input
                type="text"
                placeholder="SEARCH ESTATE, LOCALITY, OR PORTAL..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-parchment-50 border border-gold-DEFAULT/30 focus:border-gold-DEFAULT text-oxford-DEFAULT text-xs pl-9 pr-3 py-2 rounded-sm outline-none font-sans"
              />
            </div>

            {/* Gender Toggle */}
            <div className="flex items-center border border-gold-DEFAULT/25 bg-parchment-100 p-1 rounded-sm">
              {[
                { id: 'all', label: 'ALL RESIDENCES' },
                { id: TargetGender.BOYS, label: 'GENTLEMEN' },
                { id: TargetGender.GIRLS, label: 'LADIES' },
                { id: TargetGender.CO_ED, label: 'CO-LIVING' },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setSelectedGender(tab.id)}
                  className={`flex-1 py-1.5 text-[10px] transition-all rounded-sm ${
                    selectedGender === tab.id
                      ? 'btn-oxford shadow-xs font-bold'
                      : 'text-stone-600 hover:text-oxford-DEFAULT'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* Rent Range Slider */}
            <div className="flex flex-col justify-center px-2">
              <div className="flex justify-between items-center text-xs font-serif text-stone-700 mb-1">
                <span>Maximum Tariff:</span>
                <span className="text-oxford-DEFAULT font-bold font-tabular">₹{maxRent.toLocaleString('en-IN')}/mo</span>
              </div>
              <input
                type="range"
                min={6000}
                max={35000}
                step={1000}
                value={maxRent}
                onChange={(e) => setMaxRent(Number(e.target.value))}
                className="w-full accent-[#0C1E36] cursor-pointer h-1.5 bg-parchment-200"
              />
            </div>

            {/* Amenity Segment Buttons */}
            <div className="flex items-center gap-2 justify-end text-[10px]">
              <button
                type="button"
                onClick={() => setFilterMeals((p) => !p)}
                className={`px-3 py-1.5 border transition-all rounded-sm ${
                  filterMeals
                    ? 'btn-oxford font-bold'
                    : 'border-gold-DEFAULT/30 bg-parchment-50 text-stone-700 hover:text-oxford-DEFAULT'
                }`}
              >
                GOURMET MEALS
              </button>
              <button
                type="button"
                onClick={() => setFilterAC((p) => !p)}
                className={`px-3 py-1.5 border transition-all rounded-sm ${
                  filterAC
                    ? 'btn-oxford font-bold'
                    : 'border-gold-DEFAULT/30 bg-parchment-50 text-stone-700 hover:text-oxford-DEFAULT'
                }`}
              >
                CLIMATE AC
              </button>
              <button
                type="button"
                onClick={() => setFilterPowerBackup((p) => !p)}
                className={`px-3 py-1.5 border transition-all rounded-sm ${
                  filterPowerBackup
                    ? 'btn-oxford font-bold'
                    : 'border-gold-DEFAULT/30 bg-parchment-50 text-stone-700 hover:text-oxford-DEFAULT'
                }`}
              >
                24/7 POWER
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
          <div className="royal-card p-12 text-center max-w-md mx-auto rounded-sm font-serif text-sm bg-white">
            <Crown className="w-10 h-10 text-gold-DEFAULT mx-auto mb-3" />
            <div className="text-oxford-DEFAULT font-bold text-base mb-1 font-display">NO ESTATES LOCATED</div>
            <p className="text-stone-500 mb-4 text-xs font-serif-italic">
              No collegiate properties matched your current tariff parameters. Kindly relax the ceiling budget.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setSelectedGender('all');
                setMaxRent(35000);
                setFilterMeals(false);
                setFilterAC(false);
                setFilterPowerBackup(false);
              }}
              className="px-4 py-2 btn-oxford text-xs"
            >
              RESET PARAMETERS
            </button>
          </div>
        )}

        {/* Side-by-Side Comparison Dock */}
        {comparedListings.length > 0 && (
          <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-40 bg-oxford-DEFAULT text-white px-6 py-3.5 border border-gold-DEFAULT/40 shadow-2xl flex items-center gap-6 font-display text-xs rounded-sm">
            <div className="flex items-center gap-2">
              <Scale className="w-4 h-4 text-gold-DEFAULT" />
              <span>
                COMPARISON SALON: <strong className="text-gold-DEFAULT">{comparedListings.length} OF 4 SELECTED</strong>
              </span>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setComparedListings([])}
                className="text-stone-300 hover:text-white px-2 py-1 font-serif"
              >
                Clear
              </button>
              <button
                type="button"
                onClick={() => setIsCompareModalOpen(true)}
                className="btn-gold px-4 py-1.5 text-xs rounded-sm"
              >
                OPEN COMPARISON SALON &rarr;
              </button>
            </div>
          </div>
        )}

        {/* Comparison Modal */}
        <ComparisonModal
          isOpen={isCompareModalOpen}
          onClose={() => setIsCompareModalOpen(false)}
          listings={comparedListings}
          onRemoveListing={(id) =>
            setComparedListings((prev) => prev.filter((l) => l.id !== id))
          }
          onContactListing={(item) => {
            alert(`Concierge inquiry initiated for: ${item.title}`);
          }}
        />

        {/* Comprehensive Estate Inspection Modal */}
        {selectedListingDetail && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs font-sans text-xs">
            <div className="bg-white border border-gold-DEFAULT/40 max-w-2xl w-full shadow-2xl overflow-hidden max-h-[90vh] flex flex-col rounded-sm">
              <div className="relative h-56 w-full bg-stone-100 shrink-0 border-b border-gold-DEFAULT/30">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={selectedListingDetail.images?.[0]?.url || 'https://images.unsplash.com/photo-1555854877-bab0e564b8d5'}
                  alt={selectedListingDetail.title}
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-black/30" />
                <button
                  type="button"
                  onClick={() => setSelectedListingDetail(null)}
                  className="absolute top-4 right-4 p-2 bg-white/80 border border-gold-DEFAULT/40 text-oxford-DEFAULT hover:bg-white rounded-full transition-all"
                >
                  <X className="w-4 h-4" />
                </button>
                <div className="absolute bottom-4 left-5 right-5 text-white">
                  <span className="royal-crest-tag mb-1.5 inline-block text-[9px] bg-white text-oxford-DEFAULT font-bold">
                    {selectedListingDetail.targetGender} // ZERO BROKERAGE
                  </span>
                  <h3 className="font-serif text-2xl font-bold text-white">
                    {selectedListingDetail.title}
                  </h3>
                  <p className="font-serif-italic text-xs text-gold-200 mt-0.5">
                    {selectedListingDetail.address}
                  </p>
                </div>
              </div>

              {/* Modal Body */}
              <div className="p-6 overflow-y-auto space-y-5 text-stone-700 text-xs">
                <div>
                  <div className="font-display text-[10px] text-gold-DEFAULT font-bold uppercase tracking-widest mb-1.5">
                    ESTATE SPECIFICATION & HERITAGE
                  </div>
                  <p className="font-serif text-sm text-stone-700 leading-relaxed">
                    {selectedListingDetail.description}
                  </p>
                </div>

                {/* Tariff Matrix */}
                <div className="border border-gold-DEFAULT/25 bg-parchment-50 p-4 rounded-sm">
                  <div className="flex items-center justify-between font-display text-[10px] text-stone-500 mb-2 border-b border-gold-DEFAULT/20 pb-1.5">
                    <span>AUTHENTICATED MONTHLY TARIFF</span>
                    <span>NOTICE PERIOD: {selectedListingDetail.pricing?.noticePeriodDays || 30} DAYS</span>
                  </div>
                  <div className="grid grid-cols-3 gap-3 text-center">
                    <div className="p-3 border border-gold-DEFAULT/25 bg-white rounded-sm shadow-xs">
                      <span className="text-[10px] font-display text-stone-500 block">SINGLE SUITE</span>
                      <span className="text-oxford-DEFAULT font-bold font-tabular text-sm">
                        {selectedListingDetail.pricing?.singleOccupancyPrice
                          ? `₹${selectedListingDetail.pricing.singleOccupancyPrice.toLocaleString('en-IN')}`
                          : 'N/A'}
                      </span>
                    </div>
                    <div className="p-3 border-2 border-gold-DEFAULT bg-white rounded-sm shadow-xs">
                      <span className="text-[10px] font-display text-gold-DEFAULT block font-bold">PREMIER DOUBLE</span>
                      <span className="text-oxford-DEFAULT font-bold font-tabular text-sm">
                        {selectedListingDetail.pricing?.doubleOccupancyPrice
                          ? `₹${selectedListingDetail.pricing.doubleOccupancyPrice.toLocaleString('en-IN')}`
                          : 'N/A'}
                      </span>
                    </div>
                    <div className="p-3 border border-gold-DEFAULT/25 bg-white rounded-sm shadow-xs">
                      <span className="text-[10px] font-display text-stone-500 block">CLASSIC TRIPLE</span>
                      <span className="text-oxford-DEFAULT font-bold font-tabular text-sm">
                        {selectedListingDetail.pricing?.tripleOccupancyPrice
                          ? `₹${selectedListingDetail.pricing.tripleOccupancyPrice.toLocaleString('en-IN')}`
                          : 'N/A'}
                      </span>
                    </div>
                  </div>
                  <div className="mt-3 text-[11px] font-serif text-stone-600 flex justify-between">
                    <span>Refundable Deposit: ₹{selectedListingDetail.pricing?.securityDeposit?.toLocaleString('en-IN') || '10,000'}</span>
                    <span>Electricity Utility: {selectedListingDetail.pricing?.electricityChargesExtra ? 'As per sub-meter' : 'Included in Tariff'}</span>
                  </div>
                </div>

                {/* Amenities */}
                <div>
                  <div className="font-display text-[10px] text-gold-DEFAULT font-bold uppercase tracking-widest mb-2">
                    SOVEREIGN INCLUSIONS CHECK
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 font-serif text-xs">
                    {selectedListingDetail.amenities?.map((am, i) => (
                      <div
                        key={i}
                        className="flex items-center gap-2 p-2 border border-gold-DEFAULT/25 bg-white text-stone-800 rounded-sm shadow-xs"
                      >
                        <Crown className="w-3 h-3 text-gold-DEFAULT shrink-0" />
                        <span className="truncate">{am.replace(/_/g, ' ')}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Modal Footer Actions */}
              <div className="p-4 border-t border-gold-DEFAULT/25 bg-parchment-100 flex items-center justify-between gap-3 font-display text-xs">
                <button
                  type="button"
                  onClick={() => handleToggleSave(selectedListingDetail.id)}
                  className={`px-4 py-2 border rounded-sm transition ${
                    savedIds.has(selectedListingDetail.id)
                      ? 'bg-rose-50 border-rose-400 text-rose-700 font-bold'
                      : 'border-gold-DEFAULT/40 text-stone-700 hover:text-black bg-white'
                  }`}
                >
                  {savedIds.has(selectedListingDetail.id) ? '♥ IN SHORTLIST' : '♡ SHORTLIST'}
                </button>

                <div className="flex items-center gap-2">
                  <a
                    href={`https://wa.me/?text=Salutations,%20I%20am%20inquiring%20regarding%20scheduling%20a%20private%20inspection%20for%20${encodeURIComponent(selectedListingDetail.title)}%20via%20UrbanMate.`}
                    target="_blank"
                    rel="noreferrer"
                    className="px-4 py-2 border border-gold-DEFAULT/40 text-oxford-DEFAULT hover:border-oxford-DEFAULT bg-white rounded-sm font-semibold"
                  >
                    WHATSAPP WARDEN
                  </a>
                  <button
                    type="button"
                    onClick={() => {
                      alert(`Private collegiate inspection appointment locked for ${selectedListingDetail.title}.`);
                      setSelectedListingDetail(null);
                    }}
                    className="px-5 py-2 btn-oxford rounded-sm"
                  >
                    SCHEDULE FREE INSPECTION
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
