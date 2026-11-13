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
import { Search, Scale, RefreshCw, AlertCircle, Building2, MapPin, Sliders, X, Check } from 'lucide-react';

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
    title: 'Zolo Scholar - Boys Residency (5 Min walk to Campus Gate 1)',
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
    title: 'Oxford Elite Girls Hostel (Dedicated Study Suites & Security)',
    description: 'Female-only luxury accommodation with fingerprint entry, full power backup, attached bathrooms, and certified nutritionist-curated meals.',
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
      // Fallback preserved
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
        alert('Maximum 4 properties can be compared simultaneously.');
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
    <section id="accommodations" className="py-8 bg-[#090A0D] text-steel-100 font-sans">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        {/* Header Ribbon */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-6 gap-4 border-b border-surface-border pb-4">
          <div>
            <div className="flex items-center gap-2 font-mono text-[11px] text-signal-amber mb-1 uppercase tracking-wider">
              <Building2 className="w-3.5 h-3.5" />
              <span>PROPERTY_DISPATCH_LEDGER // ZERO_BROKERAGE</span>
            </div>
            <h2 className="text-xl font-semibold tracking-tight text-white">
              Verified Residences & Student PGs
            </h2>
            <p className="text-xs text-steel-400 mt-1">
              Physically verified room allocations with transparent Single/Double/Triple tariff matrices.
            </p>
          </div>

          <div className="flex items-center gap-3 font-mono text-xs">
            <span className="meta-tag text-steel-300">
              LEDGER_COUNT: <span className="text-white font-bold">{filteredListings.length}</span>
            </span>
            <button
              type="button"
              onClick={fetchBackendListings}
              disabled={loading}
              className="p-1.5 border border-surface-border bg-surface-raised hover:border-steel-500 text-steel-300 hover:text-white transition-colors"
              title="Refresh ledger"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            </button>
          </div>
        </div>

        {/* Technical Filter Ribbon */}
        <div className="border border-surface-border bg-surface-raised p-4 mb-6 shadow-panel">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-center font-mono text-xs">
            {/* Search Input */}
            <div className="relative">
              <Search className="absolute left-2.5 top-2.5 w-3.5 h-3.5 text-steel-500" />
              <input
                type="text"
                placeholder="SEARCH_QUERY: NAME / LOCALITY..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-[#08090C] border border-surface-border focus:border-signal-amber text-steel-100 text-xs pl-8 pr-3 py-1.5 rounded-sm outline-none font-mono"
              />
            </div>

            {/* Gender Toggle */}
            <div className="flex items-center border border-surface-border bg-[#08090C] p-0.5">
              {[
                { id: 'all', label: 'ALL' },
                { id: TargetGender.BOYS, label: 'BOYS' },
                { id: TargetGender.GIRLS, label: 'GIRLS' },
                { id: TargetGender.CO_ED, label: 'CO-ED' },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setSelectedGender(tab.id)}
                  className={`flex-1 py-1 text-[10px] transition-colors ${
                    selectedGender === tab.id
                      ? 'bg-signal-amber text-obsidian-950 font-bold'
                      : 'text-steel-400 hover:text-white'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* Rent Range Slider */}
            <div className="flex flex-col justify-center px-1">
              <div className="flex justify-between items-center text-[10px] text-steel-400 mb-1">
                <span>MAX_RENT:</span>
                <span className="text-signal-amber font-semibold font-tabular">₹{maxRent.toLocaleString('en-IN')}/mo</span>
              </div>
              <input
                type="range"
                min={6000}
                max={35000}
                step={1000}
                value={maxRent}
                onChange={(e) => setMaxRent(Number(e.target.value))}
                className="w-full accent-amber-500 cursor-pointer h-1.5 bg-[#08090C]"
              />
            </div>

            {/* Amenity Segment Buttons */}
            <div className="flex items-center gap-1.5 justify-end">
              <button
                type="button"
                onClick={() => setFilterMeals((p) => !p)}
                className={`px-2 py-1 border text-[10px] transition-colors ${
                  filterMeals
                    ? 'bg-signal-amber text-obsidian-950 border-signal-amber font-bold'
                    : 'border-surface-border bg-[#08090C] text-steel-400 hover:text-white'
                }`}
              >
                MEALS_INC
              </button>
              <button
                type="button"
                onClick={() => setFilterAC((p) => !p)}
                className={`px-2 py-1 border text-[10px] transition-colors ${
                  filterAC
                    ? 'bg-signal-cyan text-obsidian-950 border-signal-cyan font-bold'
                    : 'border-surface-border bg-[#08090C] text-steel-400 hover:text-white'
                }`}
              >
                AC_ROOMS
              </button>
              <button
                type="button"
                onClick={() => setFilterPowerBackup((p) => !p)}
                className={`px-2 py-1 border text-[10px] transition-colors ${
                  filterPowerBackup
                    ? 'bg-signal-emerald text-obsidian-950 border-signal-emerald font-bold'
                    : 'border-surface-border bg-[#08090C] text-steel-400 hover:text-white'
                }`}
              >
                DG_BACKUP
              </button>
            </div>
          </div>
        </div>

        {/* Listings Grid */}
        {filteredListings.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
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
          <div className="border border-surface-border bg-surface-raised p-12 text-center max-w-md mx-auto rounded-sm font-mono text-xs">
            <AlertCircle className="w-8 h-8 text-signal-amber mx-auto mb-3" />
            <div className="text-white font-semibold mb-1">NO_PROPERTIES_FOUND</div>
            <p className="text-steel-400 mb-4 font-sans text-xs">
              No verified listings matched your filter constraints. Adjust ceiling budget or toggle off filters.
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
              className="px-3 py-1.5 bg-signal-amber text-obsidian-950 font-bold"
            >
              RESET_FILTERS
            </button>
          </div>
        )}

        {/* Comparison Dock Bar */}
        {comparedListings.length > 0 && (
          <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-40 bg-[#0C0E14] text-white px-5 py-3 border border-surface-border shadow-panel flex items-center gap-6 font-mono text-xs">
            <div className="flex items-center gap-2">
              <Scale className="w-4 h-4 text-signal-amber" />
              <span>
                COMPARE_DOCK: <strong className="text-signal-amber">{comparedListings.length} OF 4</strong>
              </span>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setComparedListings([])}
                className="text-steel-400 hover:text-white px-2 py-1"
              >
                [CLEAR]
              </button>
              <button
                type="button"
                onClick={() => setIsCompareModalOpen(true)}
                className="bg-signal-amber text-obsidian-950 font-bold px-3 py-1"
              >
                OPEN_COMPARISON_MATRIX &rarr;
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
            alert(`Direct warden contact opened for: ${item.title}`);
          }}
        />

        {/* Property Inspection Dossier Modal */}
        {selectedListingDetail && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 font-mono text-xs">
            <div className="bg-surface-raised border border-surface-border max-w-2xl w-full shadow-panel overflow-hidden max-h-[90vh] flex flex-col rounded-sm">
              <div className="relative h-48 w-full bg-[#08090C] shrink-0 border-b border-surface-border">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={selectedListingDetail.images?.[0]?.url || 'https://images.unsplash.com/photo-1555854877-bab0e564b8d5'}
                  alt={selectedListingDetail.title}
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#090A0D] via-transparent to-black/60" />
                <button
                  type="button"
                  onClick={() => setSelectedListingDetail(null)}
                  className="absolute top-3 right-3 p-1.5 bg-[#090A0D] border border-surface-border text-steel-300 hover:text-white"
                >
                  <X className="w-4 h-4" />
                </button>
                <div className="absolute bottom-3 left-4 right-4 text-white">
                  <span className="meta-tag text-[9px] text-signal-amber border-signal-amber/40 mb-1 inline-block">
                    {selectedListingDetail.targetGender} // ZERO_BROKERAGE
                  </span>
                  <h3 className="font-semibold text-base font-sans text-white">
                    {selectedListingDetail.title}
                  </h3>
                  <p className="text-[11px] text-steel-400 mt-0.5">
                    {selectedListingDetail.address}
                  </p>
                </div>
              </div>

              {/* Modal Body */}
              <div className="p-5 overflow-y-auto space-y-4 font-sans text-xs">
                <div>
                  <div className="font-mono text-[10px] text-steel-500 uppercase tracking-wider mb-1">
                    PROPERTY_SPECIFICATION
                  </div>
                  <p className="text-steel-300 leading-relaxed text-xs">
                    {selectedListingDetail.description}
                  </p>
                </div>

                {/* Tariff Ledger */}
                <div className="border border-surface-border bg-[#0C0E14] p-3 font-mono">
                  <div className="flex items-center justify-between text-[10px] text-steel-400 mb-2 border-b border-surface-border pb-1">
                    <span>VERIFIED_MONTHLY_TARIFF</span>
                    <span>LOCK-IN: {selectedListingDetail.pricing?.noticePeriodDays || 30} DAYS</span>
                  </div>
                  <div className="grid grid-cols-3 gap-2 text-center text-xs">
                    <div className="p-2 border border-surface-border bg-surface-raised">
                      <span className="text-[10px] text-steel-500 block">SINGLE</span>
                      <span className="text-white font-bold">
                        {selectedListingDetail.pricing?.singleOccupancyPrice
                          ? `₹${selectedListingDetail.pricing.singleOccupancyPrice.toLocaleString('en-IN')}`
                          : 'N/A'}
                      </span>
                    </div>
                    <div className="p-2 border border-signal-amber bg-surface-raised">
                      <span className="text-[10px] text-signal-amber block">DOUBLE</span>
                      <span className="text-signal-amber font-bold">
                        {selectedListingDetail.pricing?.doubleOccupancyPrice
                          ? `₹${selectedListingDetail.pricing.doubleOccupancyPrice.toLocaleString('en-IN')}`
                          : 'N/A'}
                      </span>
                    </div>
                    <div className="p-2 border border-surface-border bg-surface-raised">
                      <span className="text-[10px] text-steel-500 block">TRIPLE</span>
                      <span className="text-white font-bold">
                        {selectedListingDetail.pricing?.tripleOccupancyPrice
                          ? `₹${selectedListingDetail.pricing.tripleOccupancyPrice.toLocaleString('en-IN')}`
                          : 'N/A'}
                      </span>
                    </div>
                  </div>
                  <div className="mt-2 text-[10px] text-steel-500 flex justify-between">
                    <span>SECURITY_DEPOSIT: ₹{selectedListingDetail.pricing?.securityDeposit?.toLocaleString('en-IN') || '10,000'}</span>
                    <span>POWER: {selectedListingDetail.pricing?.electricityChargesExtra ? 'PER_METER' : 'INCLUDED'}</span>
                  </div>
                </div>

                {/* Amenities */}
                <div>
                  <div className="font-mono text-[10px] text-steel-500 uppercase tracking-wider mb-2">
                    VERIFIED_AMENITY_CHECK
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 font-mono text-[11px]">
                    {selectedListingDetail.amenities?.map((am, i) => (
                      <div
                        key={i}
                        className="flex items-center gap-1.5 p-1.5 border border-surface-border bg-[#0C0E14] text-steel-300"
                      >
                        <span className="text-signal-emerald font-bold">✓</span>
                        <span className="truncate">{am.replace(/_/g, ' ')}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Modal Footer Actions */}
              <div className="p-4 border-t border-surface-border bg-[#0C0E14] flex items-center justify-between gap-3 font-mono text-xs">
                <button
                  type="button"
                  onClick={() => handleToggleSave(selectedListingDetail.id)}
                  className={`px-3 py-1.5 border ${
                    savedIds.has(selectedListingDetail.id)
                      ? 'bg-signal-rose/20 border-signal-rose text-signal-rose font-bold'
                      : 'border-surface-border text-steel-300 hover:text-white'
                  }`}
                >
                  {savedIds.has(selectedListingDetail.id) ? '★ IN_SAVED' : '☆ SAVE'}
                </button>

                <div className="flex items-center gap-2">
                  <a
                    href={`https://wa.me/?text=Hi,%20I%20am%20inquiring%20about%20booking%20a%20visit%20for%20${encodeURIComponent(selectedListingDetail.title)}%20via%20UrbanMate`}
                    target="_blank"
                    rel="noreferrer"
                    className="px-3 py-1.5 border border-surface-border text-steel-200 hover:text-signal-emerald hover:border-signal-emerald"
                  >
                    WHATSAPP_WARDEN
                  </a>
                  <button
                    type="button"
                    onClick={() => {
                      alert(`Physical inspection appointment locked for ${selectedListingDetail.title}.`);
                      setSelectedListingDetail(null);
                    }}
                    className="px-4 py-1.5 bg-signal-amber text-obsidian-950 font-bold"
                  >
                    SCHEDULE_VISIT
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
