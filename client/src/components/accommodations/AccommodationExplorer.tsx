'use client';

import React, { useState, useMemo } from 'react';
import { 
  Search, 
  SlidersHorizontal, 
  X, 
  MapPin, 
  ShieldCheck, 
  Star, 
  Phone, 
  MessageCircle, 
  Check, 
  Bookmark, 
  Layers, 
  LayoutGrid, 
  Map as MapIcon,
  DollarSign,
  ChevronRight,
  Sparkles,
  Share2
} from 'lucide-react';
import { AccommodationListingDTO, Amenity, TargetGender } from '@urbanmate/shared';
import AccommodationCard from './AccommodationCard';
import ComparisonModal from './ComparisonModal';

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
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedGender, setSelectedGender] = useState<string>('all');
  const [maxBudget, setMaxBudget] = useState<number>(25000);
  const [selectedAmenities, setSelectedAmenities] = useState<Amenity[]>([]);
  const [verifiedOnly, setVerifiedOnly] = useState<boolean>(false);
  const [viewMode, setViewMode] = useState<'grid' | 'split'>('grid');

  // Detail Modal State
  const [inspectedListing, setInspectedListing] = useState<AccommodationListingDTO | null>(null);

  // Comparison State
  const [comparingListings, setComparingListings] = useState<AccommodationListingDTO[]>([]);
  const [showComparisonModal, setShowComparisonModal] = useState<boolean>(false);

  // Filter listings
  const filteredListings = useMemo(() => {
    return initialListings.filter((item) => {
      // Search
      if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase();
        const matchTitle = item.title?.toLowerCase().includes(query);
        const matchLocality = item.locality?.toLowerCase().includes(query);
        const matchDesc = item.description?.toLowerCase().includes(query);
        if (!matchTitle && !matchLocality && !matchDesc) return false;
      }

      // Gender
      if (selectedGender !== 'all' && item.targetGender !== selectedGender) {
        return false;
      }

      // Budget
      const startingPrice = item.pricing?.tripleOccupancyPrice ||
        item.pricing?.doubleOccupancyPrice ||
        item.pricing?.singleOccupancyPrice ||
        0;
      if (startingPrice > maxBudget) return false;

      // Verified
      if (verifiedOnly && !item.isVerified) return false;

      // Amenities
      if (selectedAmenities.length > 0) {
        const hasAllAmenities = selectedAmenities.every((amenity) =>
          item.amenities?.includes(amenity)
        );
        if (!hasAllAmenities) return false;
      }

      return true;
    });
  }, [initialListings, searchQuery, selectedGender, maxBudget, selectedAmenities, verifiedOnly]);

  const toggleAmenity = (amenity: Amenity) => {
    setSelectedAmenities((prev) =>
      prev.includes(amenity) ? prev.filter((a) => a !== amenity) : [...prev, amenity]
    );
  };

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
      {/* Search & Filter Control Bar */}
      <div className="editorial-card p-5 bg-white space-y-4">
        {/* Top Search & Gender Row */}
        <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-ink-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by neighborhood, road, PG name, or landmark (e.g. SG Palya, Koramangala)..."
              className="w-full pl-10 pr-4 py-2.5 text-xs bg-sand-50 border border-sand-300 rounded-lg focus:outline-none focus:border-terracotta text-ink placeholder:text-ink-400"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-400 hover:text-ink"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Gender Tabs */}
          <div className="flex items-center gap-1 p-1 bg-sand-100 rounded-lg border border-sand-200">
            {[
              { id: 'all', label: 'All Housing' },
              { id: TargetGender.BOYS, label: 'Boys' },
              { id: TargetGender.GIRLS, label: 'Girls' },
              { id: TargetGender.CO_ED, label: 'Co-Living' },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setSelectedGender(tab.id)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-all ${
                  selectedGender === tab.id
                    ? 'bg-ink text-sand-100 shadow-sm'
                    : 'text-ink-600 hover:text-ink hover:bg-sand-200'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* View toggle */}
          <div className="hidden sm:flex items-center gap-1 border-l border-sand-200 pl-3">
            <button
              onClick={() => setViewMode('grid')}
              className={`p-2 rounded-lg transition-colors ${
                viewMode === 'grid' ? 'bg-sand-200 text-ink' : 'text-ink-400 hover:text-ink'
              }`}
              title="Grid View"
            >
              <LayoutGrid className="w-4 h-4" />
            </button>
            <button
              onClick={() => setViewMode('split')}
              className={`p-2 rounded-lg transition-colors ${
                viewMode === 'split' ? 'bg-sand-200 text-ink' : 'text-ink-400 hover:text-ink'
              }`}
              title="Editorial Split View"
            >
              <Layers className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Filters Row: Budget Slider & Amenity Chips */}
        <div className="pt-3 border-t border-sand-200 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
          {/* Budget slider */}
          <div className="flex items-center gap-3 w-full lg:w-72">
            <span className="text-xs font-semibold text-ink whitespace-nowrap">
              Max Rent:
            </span>
            <input
              type="range"
              min="6000"
              max="35000"
              step="1000"
              value={maxBudget}
              onChange={(e) => setMaxBudget(Number(e.target.value))}
              className="w-full cursor-pointer"
            />
            <span className="text-xs font-serif font-bold text-terracotta whitespace-nowrap">
              ₹{maxBudget.toLocaleString('en-IN')}
            </span>
          </div>

          {/* Amenity toggles */}
          <div className="flex flex-wrap items-center gap-2">
            {[
              { id: Amenity.WIFI, label: 'WiFi' },
              { id: Amenity.AC, label: 'AC' },
              { id: Amenity.FOOD_INCLUDED, label: 'Food Mess' },
              { id: Amenity.ATTACHED_WASHROOM, label: 'Attached Bath' },
              { id: Amenity.LAUNDRY, label: 'Laundry' },
              { id: Amenity.BIOMETRIC, label: 'Biometric' },
            ].map((amenity) => {
              const active = selectedAmenities.includes(amenity.id);
              return (
                <button
                  key={amenity.id}
                  onClick={() => toggleAmenity(amenity.id)}
                  className={`px-2.5 py-1 text-xs rounded-md border transition-all flex items-center gap-1.5 ${
                    active
                      ? 'bg-terracotta-50 border-terracotta text-terracotta-700 font-medium'
                      : 'bg-white border-sand-300 text-ink-600 hover:border-sand-400'
                  }`}
                >
                  {active && <Check className="w-3 h-3 text-terracotta" />}
                  <span>{amenity.label}</span>
                </button>
              );
            })}

            {/* Verified stay toggle */}
            <button
              onClick={() => setVerifiedOnly(!verifiedOnly)}
              className={`px-2.5 py-1 text-xs rounded-md border transition-all flex items-center gap-1.5 ${
                verifiedOnly
                  ? 'bg-sage-50 border-sage text-sage-700 font-medium'
                  : 'bg-white border-sand-300 text-ink-600 hover:border-sand-400'
              }`}
            >
              <ShieldCheck className="w-3.5 h-3.5 text-sage" />
              <span>Verified Only</span>
            </button>
          </div>
        </div>
      </div>

      {/* Results Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-serif text-2xl font-bold text-ink">
            Available Student Residences
          </h2>
          <p className="text-xs text-ink-500">
            Showing {filteredListings.length} vetted properties near {selectedCollegeName}
          </p>
        </div>

        {comparingListings.length > 0 && (
          <button
            onClick={() => setShowComparisonModal(true)}
            className="flex items-center gap-2 px-3.5 py-1.5 bg-terracotta text-white rounded-lg text-xs font-semibold shadow-sm hover:bg-terracotta-600 transition-colors"
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            <span>Compare ({comparingListings.length}/3)</span>
          </button>
        )}
      </div>

      {/* Results Grid / Split */}
      {filteredListings.length === 0 ? (
        <div className="editorial-card p-12 text-center bg-white">
          <div className="w-12 h-12 rounded-full bg-sand-200 text-ink-500 flex items-center justify-center mx-auto mb-3">
            <Search className="w-6 h-6" />
          </div>
          <h3 className="font-serif text-lg font-bold text-ink mb-1">No residences match your criteria</h3>
          <p className="text-xs text-ink-500 max-w-md mx-auto mb-4">
            Try expanding your maximum rent slider or clearing some amenity filters to discover more properties.
          </p>
          <button
            onClick={() => {
              setSearchQuery('');
              setSelectedGender('all');
              setMaxBudget(35000);
              setSelectedAmenities([]);
              setVerifiedOnly(false);
            }}
            className="px-4 py-2 bg-ink text-sand-100 rounded-lg text-xs font-medium hover:bg-terracotta transition-colors"
          >
            Reset All Filters
          </button>
        </div>
      ) : (
        <div className={`grid gap-6 ${viewMode === 'grid' ? 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3' : 'grid-cols-1 lg:grid-cols-2'}`}>
          {filteredListings.map((listing) => (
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
      )}

      {/* Side-by-Side Comparison Modal */}
      {showComparisonModal && (
        <ComparisonModal
          listings={comparingListings}
          onClose={() => setShowComparisonModal(false)}
          onRemove={(id) => setComparingListings((prev) => prev.filter((l) => l.id !== id))}
        />
      )}

      {/* Detailed Listing Modal / Drawer */}
      {inspectedListing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-ink/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white border border-sand-300 rounded-2xl shadow-modal max-w-4xl w-full max-h-[92vh] flex flex-col overflow-hidden">
            {/* Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-sand-200 bg-sand-50">
              <div className="flex items-center gap-3">
                <span className="editorial-badge bg-sand-200 text-ink uppercase text-[10px]">
                  {inspectedListing.targetGender} Residence
                </span>
                {inspectedListing.isVerified && (
                  <span className="editorial-badge bg-sage-50 text-sage-700 border border-sage-200 text-[10px]">
                    <ShieldCheck className="w-3.5 h-3.5 text-sage" /> Vetted by UrbanMate
                  </span>
                )}
              </div>
              <button
                onClick={() => setInspectedListing(null)}
                className="p-1.5 text-ink-500 hover:text-ink hover:bg-sand-200 rounded-lg transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Scrollable Content */}
            <div className="overflow-y-auto p-6 space-y-6">
              {/* Photo Showcase */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3 rounded-xl overflow-hidden">
                <div className="md:col-span-2 h-64 md:h-80 bg-sand-200">
                  <img
                    src={inspectedListing.images?.[0]?.url || 'https://images.unsplash.com/photo-1555854877-bab0e564b8d5?auto=format&fit=crop&w=800&q=80'}
                    alt={inspectedListing.title}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="flex flex-col gap-3 h-64 md:h-80">
                  <div className="h-1/2 bg-sand-200 rounded-lg overflow-hidden">
                    <img
                      src={inspectedListing.images?.[1]?.url || 'https://images.unsplash.com/photo-1595526114035-0d45ed16cfbf?auto=format&fit=crop&w=600&q=80'}
                      alt="Room Interior"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="h-1/2 bg-sand-200 rounded-lg overflow-hidden">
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
                <div className="flex items-center gap-1.5 text-xs text-ink-500 mb-1">
                  <MapPin className="w-3.5 h-3.5 text-terracotta" />
                  <span>{inspectedListing.address || inspectedListing.locality}</span>
                </div>
                <h1 className="font-serif text-2xl md:text-3xl font-bold text-ink mb-2">
                  {inspectedListing.title}
                </h1>
                <p className="text-xs text-ink-600 leading-relaxed">
                  {inspectedListing.description}
                </p>
              </div>

              {/* Tariff Matrix */}
              <div className="editorial-card p-4 bg-sand-50/50">
                <h3 className="font-serif font-bold text-sm text-ink mb-3">Room Options & Monthly Tariffs</h3>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="p-3 bg-white rounded-lg border border-sand-200">
                    <span className="text-[10px] uppercase font-semibold text-ink-400 block">Single Occupancy</span>
                    <span className="font-serif text-lg font-bold text-ink">
                      ₹{inspectedListing.pricing?.singleOccupancyPrice?.toLocaleString('en-IN') || '14,500'}
                    </span>
                    <span className="text-[11px] text-ink-500 block">/month</span>
                  </div>
                  <div className="p-3 bg-white rounded-lg border border-sand-200">
                    <span className="text-[10px] uppercase font-semibold text-ink-400 block">Double Sharing</span>
                    <span className="font-serif text-lg font-bold text-ink">
                      ₹{inspectedListing.pricing?.doubleOccupancyPrice?.toLocaleString('en-IN') || '9,500'}
                    </span>
                    <span className="text-[11px] text-ink-500 block">/month</span>
                  </div>
                  <div className="p-3 bg-white rounded-lg border border-sand-200">
                    <span className="text-[10px] uppercase font-semibold text-ink-400 block">Triple Sharing</span>
                    <span className="font-serif text-lg font-bold text-ink">
                      ₹{inspectedListing.pricing?.tripleOccupancyPrice?.toLocaleString('en-IN') || '7,500'}
                    </span>
                    <span className="text-[11px] text-ink-500 block">/month</span>
                  </div>
                </div>

                <div className="mt-3 pt-3 border-t border-sand-200 flex flex-wrap items-center gap-6 text-xs text-ink-600">
                  <div>
                    <span className="text-ink-400">Security Deposit:</span>{' '}
                    <span className="font-semibold text-ink">₹{inspectedListing.pricing?.securityDeposit?.toLocaleString('en-IN') || '15,000'}</span>
                  </div>
                  <div>
                    <span className="text-ink-400">Notice Period:</span>{' '}
                    <span className="font-semibold text-ink">{inspectedListing.pricing?.noticePeriodDays || 30} Days</span>
                  </div>
                  <div>
                    <span className="text-ink-400">Electricity:</span>{' '}
                    <span className="font-semibold text-ink">
                      {inspectedListing.pricing?.electricityChargesExtra ? 'As per sub-meter' : 'Included in rent'}
                    </span>
                  </div>
                </div>
              </div>

              {/* Verified Amenities */}
              <div>
                <h3 className="font-serif font-bold text-sm text-ink mb-2">Verified Facilities & Inclusions</h3>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                  {inspectedListing.amenities?.map((amenity) => (
                    <div key={amenity} className="flex items-center gap-2 text-xs text-ink-700 p-2 bg-sand-50 rounded-lg border border-sand-200">
                      <Check className="w-3.5 h-3.5 text-sage" />
                      <span className="capitalize">{amenity.replace('_', ' ')}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Sticky Modal Footer */}
            <div className="px-6 py-4 border-t border-sand-200 bg-sand-50 flex items-center justify-between">
              <button
                onClick={() => onToggleSave(inspectedListing.id)}
                className={`flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-medium border transition-colors ${
                  savedIds.includes(inspectedListing.id)
                    ? 'bg-terracotta text-white border-terracotta'
                    : 'bg-white border-sand-300 text-ink-700 hover:border-sand-400'
                }`}
              >
                <Bookmark className="w-4 h-4" />
                <span>{savedIds.includes(inspectedListing.id) ? 'Saved to Bookmarks' : 'Save for Later'}</span>
              </button>

              <div className="flex items-center gap-2">
                <a
                  href={`tel:+919876543210`}
                  className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-white border border-sand-300 text-ink-700 hover:bg-sand-100 text-xs font-semibold transition-colors"
                >
                  <Phone className="w-3.5 h-3.5" />
                  <span>Call Warden</span>
                </a>

                <a
                  href={`https://wa.me/919876543210?text=Hi%2C%20I%20am%20a%20student%20inquiring%20about%20${encodeURIComponent(inspectedListing.title)}%20via%20UrbanMate.`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-sage text-white text-xs font-semibold hover:bg-sage-600 transition-colors shadow-sm"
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
