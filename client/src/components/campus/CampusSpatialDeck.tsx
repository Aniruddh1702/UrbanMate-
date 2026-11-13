'use client';

import React, { useState, useMemo } from 'react';
import {
  Compass,
  MapPin,
  Building2,
  UtensilsCrossed,
  Train,
  ShieldCheck,
  Clock,
  ExternalLink,
  ChevronRight,
  Sparkles,
  Layers,
  Box,
  Eye,
  CheckCircle2,
  Navigation,
} from 'lucide-react';
import dynamic from 'next/dynamic';

// Dynamic import for optional 3D Simulator view
const MiniatureCityCanvas = dynamic(
  () => import('../3d/MiniatureCityCanvas'),
  {
    ssr: false,
    loading: () => (
      <div className="w-full h-[460px] rounded-2xl bg-[#F5F2EB] flex flex-col items-center justify-center text-xs text-stone-500 gap-2">
        <div className="w-6 h-6 border-2 border-[#0D4744] border-t-transparent rounded-full animate-spin" />
        <span>Loading 3D Campus Mesh...</span>
      </div>
    ),
  }
);

export interface CampusSpatialPOI {
  id: string;
  name: string;
  category: 'campus' | 'pg' | 'hostel' | 'food' | 'transit';
  distanceToCampus: string;
  walkMinutes: number;
  gateAccess: string;
  priceNote: string;
  rating: number;
  verified: boolean;
  address: string;
  image: string;
  tags: string[];
  description: string;
  coords: { x: number; y: number }; // Percentage 0..100 in the radar view
}

const DEFAULT_POIS: CampusSpatialPOI[] = [
  {
    id: 'central-campus',
    name: 'Christ University — Main Gate & Central Library',
    category: 'campus',
    distanceToCampus: 'Campus Epicenter',
    walkMinutes: 0,
    gateAccess: 'Gate 1 & Gate 2',
    priceNote: 'Academic Complex',
    rating: 4.9,
    verified: true,
    address: 'Hosur Road, Bhavani Nagar, SG Palya, Bengaluru',
    image: 'https://images.unsplash.com/photo-1541339907198-e08756dedf3f?auto=format&fit=crop&w=800&q=80',
    tags: ['Gate 1', 'Gate 2', '24/7 Library', 'Wi-Fi Zone', 'Auditorium'],
    description: 'Central academic headquarters with 7-storey digital library, student affairs helpdesk, and campus shuttle depot.',
    coords: { x: 50, y: 50 },
  },
  {
    id: 'poi-cambridge-pg',
    name: 'Stanza Living — Cambridge House',
    category: 'pg',
    distanceToCampus: '250m from Gate 2',
    walkMinutes: 3,
    gateAccess: 'Gate 2 Direct Pathway',
    priceNote: '₹11,000/mo (Meals incl.)',
    rating: 4.8,
    verified: true,
    address: '88, 7th Cross, Koramangala 4th Block, Bengaluru',
    image: 'https://images.unsplash.com/photo-1555854877-bab0e564b8d5?auto=format&fit=crop&w=800&q=80',
    tags: ['Biometric Access', '300 Mbps Wi-Fi', '3x Meals', 'Study Room'],
    description: 'High-rated premium student living with dedicated quiet study bays, high-speed fiber, and biometric perimeter.',
    coords: { x: 32, y: 36 },
  },
  {
    id: 'poi-zolo-scholar',
    name: 'Zolo Scholar — Boys Residency',
    category: 'hostel',
    distanceToCampus: '400m from Gate 1',
    walkMinutes: 5,
    gateAccess: 'Gate 1 via SG Palya Road',
    priceNote: '₹9,500/mo (Double Sharing)',
    rating: 4.6,
    verified: true,
    address: '14, Bhavani Nagar, SG Palya, Bengaluru',
    image: 'https://images.unsplash.com/photo-1595526114035-0d45ed16cfbf?auto=format&fit=crop&w=800&q=80',
    tags: ['Boys Only', 'Power Backup', 'Gym Included', 'No Curfew'],
    description: 'Designed exclusively for university scholars. Equipped with gym facilities, backup generators, and 24/7 resident warden.',
    coords: { x: 68, y: 32 },
  },
  {
    id: 'poi-saraswati-girls',
    name: 'Saraswati Girls Residency',
    category: 'hostel',
    distanceToCampus: '350m from Gate 1',
    walkMinutes: 4,
    gateAccess: 'Gate 1 Well-Lit Lane',
    priceNote: '₹10,500/mo (Double/Triple)',
    rating: 4.7,
    verified: true,
    address: '22, Main Dairy Circle Road, Bengaluru',
    image: 'https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?auto=format&fit=crop&w=800&q=80',
    tags: ['Girls Only', 'CCTV 24/7', 'Home Cooked Food', 'Attached Bath'],
    description: 'Strict security with biometric entry, evening warden attendance, and clean home-style nutritious food.',
    coords: { x: 36, y: 68 },
  },
  {
    id: 'poi-annapurna-tiffin',
    name: 'Annapurna Ghar Ka Khana (Student Dabba)',
    category: 'food',
    distanceToCampus: '300m delivery corridor',
    walkMinutes: 4,
    gateAccess: 'Direct Hostel Gate Delivery',
    priceNote: '₹80/thali (Monthly Subs Available)',
    rating: 4.9,
    verified: true,
    address: 'Shop 4, Near JNC Road, Koramangala, Bengaluru',
    image: 'https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=800&q=80',
    tags: ['4 Rotis + Sabzi + Dal', 'Doorstep Drop', 'Hygienic Kitchen'],
    description: 'Clean student meal subscriptions. Freshly prepared North/South Indian thalis delivered hot to PG reception desks.',
    coords: { x: 62, y: 70 },
  },
  {
    id: 'poi-transit-metro',
    name: 'Dairy Circle BMTC & Metro Feeder Hub',
    category: 'transit',
    distanceToCampus: '500m • 6 min walk',
    walkMinutes: 6,
    gateAccess: 'Pedestrian Skywalk to Gate 1',
    priceNote: '₹10 - ₹25 Fare',
    rating: 4.5,
    verified: true,
    address: 'Dairy Circle Flyover Underpass, Bengaluru',
    image: 'https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?auto=format&fit=crop&w=800&q=80',
    tags: ['Feeder 342F', 'Shared E-Rickshaws', '24/7 Auto Stand', 'Police Booth'],
    description: 'Main campus transit artery connecting to Purple Line Metro, Majestic Central Bus Depot, and Koramangala hubs.',
    coords: { x: 74, y: 56 },
  },
];

interface CampusSpatialDeckProps {
  collegeName?: string;
  onExploreAccommodations?: () => void;
  onAskAIBuddy?: (prompt: string) => void;
}

export default function CampusSpatialDeck({
  collegeName = 'Christ University (Central Campus)',
  onExploreAccommodations,
  onAskAIBuddy,
}: CampusSpatialDeckProps) {
  const [viewMode, setViewMode] = useState<'spatial' | '3d'>('spatial');
  const [activeCategory, setActiveCategory] = useState<'all' | 'pg' | 'hostel' | 'food' | 'transit'>('all');
  const [selectedPOIId, setSelectedPOIId] = useState<string>('poi-cambridge-pg');

  // Filtered POIs
  const filteredPOIs = useMemo(() => {
    if (activeCategory === 'all') return DEFAULT_POIS;
    return DEFAULT_POIS.filter((p) => p.category === activeCategory || p.category === 'campus');
  }, [activeCategory]);

  const selectedPOI = useMemo(() => {
    return DEFAULT_POIS.find((p) => p.id === selectedPOIId) || DEFAULT_POIS[1];
  }, [selectedPOIId]);

  return (
    <div className="rounded-3xl bg-white border border-[#E8E4DC] overflow-hidden shadow-xs">
      {/* Top Header Deck */}
      <div className="p-5 sm:p-6 border-b border-[#E8E4DC] flex flex-col md:flex-row md:items-center justify-between gap-4 bg-[#FBF9F5]">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#0D4744]/10 text-[#0D4744] text-[11px] font-bold">
              <Compass className="w-3.5 h-3.5" />
              Campus Spatial District
            </span>
            <span className="text-xs text-stone-500 font-medium">
              • 1km Perimeter
            </span>
          </div>
          <h2 className="text-lg sm:text-xl font-extrabold text-[#1A1A1A] tracking-tight">
            Spatial Radar: <span className="text-[#0D4744]">{collegeName.split('(')[0].trim()}</span>
          </h2>
          <p className="text-xs text-stone-600 mt-0.5">
            Tactile view of verified PGs, hostels, tiffin kitchens, and pedestrian gates around your campus.
          </p>
        </div>

        {/* View Switcher: Architectural Spatial vs 3D Mesh */}
        <div className="flex items-center gap-2 self-start md:self-auto">
          <div className="inline-flex p-1 rounded-xl bg-[#E8E4DC]/60 border border-[#E8E4DC]">
            <button
              onClick={() => setViewMode('spatial')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all ${
                viewMode === 'spatial'
                  ? 'bg-white text-[#0D4744] shadow-xs'
                  : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              <span>Spatial Radar</span>
            </button>
            <button
              onClick={() => setViewMode('3d')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all ${
                viewMode === '3d'
                  ? 'bg-white text-[#0D4744] shadow-xs'
                  : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              <Box className="w-3.5 h-3.5" />
              <span>3D Hologram</span>
            </button>
          </div>
        </div>
      </div>

      {/* Category Filter Bar */}
      <div className="px-5 py-3 border-b border-[#E8E4DC] bg-white flex items-center justify-between gap-3 overflow-x-auto">
        <div className="flex items-center gap-2 shrink-0">
          {[
            { id: 'all', label: 'All Markers', count: DEFAULT_POIS.length },
            { id: 'pg', label: 'Verified PGs', count: 1 },
            { id: 'hostel', label: 'Hostels', count: 2 },
            { id: 'food', label: 'Tiffin & Food', count: 1 },
            { id: 'transit', label: 'Transit Hubs', count: 1 },
          ].map((cat) => (
            <button
              key={cat.id}
              onClick={() => setActiveCategory(cat.id as any)}
              className={`px-3 py-1.5 rounded-full text-xs font-bold transition-all shrink-0 ${
                activeCategory === cat.id
                  ? 'bg-[#0D4744] text-white shadow-xs'
                  : 'bg-[#F5F2EB] text-stone-600 hover:bg-[#E8E4DC] hover:text-[#1A1A1A]'
              }`}
            >
              {cat.label} ({cat.count})
            </button>
          ))}
        </div>

        {onExploreAccommodations && (
          <button
            onClick={onExploreAccommodations}
            className="text-xs font-extrabold text-[#0D4744] hover:text-[#E06D3B] flex items-center gap-1 shrink-0 transition-colors"
          >
            <span>Open Full Listings</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      {/* Main Content: Spatial Radar or 3D Simulator */}
      {viewMode === '3d' ? (
        <div className="p-4 sm:p-6 bg-[#FBF9F5]">
          <div className="w-full h-[460px] rounded-2xl overflow-hidden border border-[#E8E4DC] shadow-inner">
            <MiniatureCityCanvas
              selectedBuildingId={selectedPOIId}
              onSelectBuilding={(poi) => setSelectedPOIId(poi.id)}
              hideOverlayCard={false}
              className="w-full h-full"
            />
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 min-h-[480px]">
          {/* Left / Center: The Architectural Spatial District Radar */}
          <div className="lg:col-span-7 xl:col-span-8 p-6 sm:p-8 bg-[#FBF9F5] border-b lg:border-b-0 lg:border-r border-[#E8E4DC] relative flex flex-col justify-between overflow-hidden select-none">
            {/* Visual Compass & Legend */}
            <div className="flex items-center justify-between text-[11px] font-semibold text-stone-500 z-10 mb-4">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
                <span className="font-bold text-stone-700">GPS Live Ground Lock</span>
                <span>• North-Up Oriented</span>
              </div>
              <div className="hidden sm:flex items-center gap-4 text-xs">
                <span className="flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-[#0D4744]" /> Campus Core
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-[#E06D3B]" /> Verified PG
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-blue-600" /> Transit
                </span>
              </div>
            </div>

            {/* Radar Field Container */}
            <div className="relative w-full h-[380px] sm:h-[420px] rounded-2xl bg-white border border-[#E8E4DC] overflow-hidden flex items-center justify-center shadow-inner">
              {/* Subtle Grid Pattern */}
              <div
                className="absolute inset-0 opacity-40 pointer-events-none"
                style={{
                  backgroundImage:
                    'radial-gradient(circle, #D8D2C5 1px, transparent 1px)',
                  backgroundSize: '24px 24px',
                }}
              />

              {/* Concentric Walking Distance Rings */}
              {/* Ring 3: 1km (12 min walk) */}
              <div className="absolute w-[360px] h-[360px] sm:w-[400px] sm:h-[400px] rounded-full border border-dashed border-[#D8D2C5]/80 pointer-events-none flex items-start justify-center">
                <span className="text-[9px] uppercase tracking-wider font-extrabold text-stone-400 bg-white px-1.5 rounded -mt-2">
                  1 km • 12 min walk
                </span>
              </div>

              {/* Ring 2: 500m (6 min walk) */}
              <div className="absolute w-[250px] h-[250px] sm:w-[280px] sm:h-[280px] rounded-full border border-[#D8D2C5] pointer-events-none flex items-start justify-center">
                <span className="text-[9px] uppercase tracking-wider font-extrabold text-stone-400 bg-white px-1.5 rounded -mt-2">
                  500m • 6 min walk
                </span>
              </div>

              {/* Ring 1: 250m (3 min walk) */}
              <div className="absolute w-[140px] h-[140px] sm:w-[160px] sm:h-[160px] rounded-full border border-emerald-300/80 bg-emerald-50/20 pointer-events-none flex items-start justify-center">
                <span className="text-[9px] uppercase tracking-wider font-extrabold text-emerald-700 bg-white px-1.5 rounded -mt-2">
                  250m • Gate Perimeter
                </span>
              </div>

              {/* Crosshairs */}
              <div className="absolute inset-x-0 top-1/2 h-px bg-[#E8E4DC] pointer-events-none" />
              <div className="absolute inset-y-0 left-1/2 w-px bg-[#E8E4DC] pointer-events-none" />

              {/* Interactive POI Markers */}
              {filteredPOIs.map((poi) => {
                const isSelected = selectedPOIId === poi.id;
                const isCampus = poi.category === 'campus';
                const isPG = poi.category === 'pg';
                const isHostel = poi.category === 'hostel';
                const isFood = poi.category === 'food';
                const isTransit = poi.category === 'transit';

                let pinColor = 'bg-[#0D4744] text-white border-white';
                if (isPG) pinColor = 'bg-[#E06D3B] text-white border-white';
                if (isHostel) pinColor = 'bg-[#135E5B] text-white border-white';
                if (isFood) pinColor = 'bg-amber-600 text-white border-white';
                if (isTransit) pinColor = 'bg-sky-700 text-white border-white';

                return (
                  <button
                    key={poi.id}
                    onClick={() => setSelectedPOIId(poi.id)}
                    style={{
                      left: `${poi.coords.x}%`,
                      top: `${poi.coords.y}%`,
                      transform: 'translate(-50%, -50%)',
                    }}
                    className={`absolute z-20 group flex flex-col items-center transition-all duration-200 focus:outline-none`}
                    title={poi.name}
                  >
                    {/* Pulsing ring on selected */}
                    {isSelected && (
                      <span className="absolute -inset-2 rounded-full bg-[#0D4744]/20 animate-ping pointer-events-none" />
                    )}

                    {/* Marker Icon */}
                    <div
                      className={`w-9 h-9 sm:w-10 sm:h-10 rounded-2xl flex items-center justify-center shadow-md border-2 transition-transform duration-200 ${pinColor} ${
                        isSelected
                          ? 'scale-110 ring-4 ring-[#0D4744]/30 shadow-lg'
                          : 'group-hover:scale-105'
                      }`}
                    >
                      {isCampus ? (
                        <Building2 className="w-5 h-5" />
                      ) : isPG ? (
                        <Building2 className="w-4 h-4" />
                      ) : isHostel ? (
                        <Building2 className="w-4 h-4" />
                      ) : isFood ? (
                        <UtensilsCrossed className="w-4 h-4" />
                      ) : (
                        <Train className="w-4 h-4" />
                      )}
                    </div>

                    {/* Marker label pill */}
                    <div
                      className={`mt-1.5 px-2.5 py-1 rounded-full text-[10px] font-extrabold whitespace-nowrap shadow-xs border transition-all ${
                        isSelected
                          ? 'bg-[#1A1A1A] text-white border-[#1A1A1A] z-30'
                          : 'bg-white/95 text-stone-800 border-[#E8E4DC] group-hover:bg-white group-hover:border-stone-400'
                      }`}
                    >
                      {poi.name.split('—')[0].trim()}
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Bottom Status & Walk Metric */}
            <div className="flex items-center justify-between text-xs text-stone-500 mt-4 pt-3 border-t border-[#E8E4DC]">
              <span className="flex items-center gap-1.5">
                <Navigation className="w-3.5 h-3.5 text-[#0D4744]" />
                <span>Showing verified listings within 12 mins walking distance</span>
              </span>
              <span className="font-bold text-[#0D4744]">
                {filteredPOIs.length} Active Nodes
              </span>
            </div>
          </div>

          {/* Right: Asymmetric Editorial Inspection Card */}
          <div className="lg:col-span-5 xl:col-span-4 p-6 sm:p-8 flex flex-col justify-between bg-white">
            <div>
              {/* Photo & Badge */}
              <div className="relative h-44 rounded-2xl overflow-hidden mb-4 border border-[#E8E4DC] shadow-xs">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={selectedPOI.image}
                  alt={selectedPOI.name}
                  className="w-full h-full object-cover transition-transform duration-300 hover:scale-[1.02]"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent pointer-events-none" />

                <div className="absolute top-3 left-3 flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/95 backdrop-blur-xs text-[11px] font-bold text-[#0D4744] shadow-xs">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Verified by UrbanMate</span>
                </div>

                <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between text-white">
                  <span className="text-xs font-bold px-2 py-0.5 rounded-md bg-black/40 backdrop-blur-xs">
                    {selectedPOI.priceNote}
                  </span>
                  <span className="text-xs font-extrabold flex items-center gap-1">
                    ★ {selectedPOI.rating}
                  </span>
                </div>
              </div>

              {/* Title & Gate Access */}
              <div className="mb-3">
                <span className="text-[10px] uppercase font-bold tracking-wider text-[#E06D3B] block mb-1">
                  {selectedPOI.category.toUpperCase()} • {selectedPOI.distanceToCampus}
                </span>
                <h3 className="text-base font-extrabold text-[#1A1A1A] leading-snug">
                  {selectedPOI.name}
                </h3>
                <p className="text-xs text-stone-600 mt-2 leading-relaxed">
                  {selectedPOI.description}
                </p>
              </div>

              {/* Walk Time Metric */}
              <div className="p-3 rounded-xl bg-[#FBF9F5] border border-[#E8E4DC] mb-4 space-y-1.5 text-xs">
                <div className="flex items-center justify-between">
                  <span className="text-stone-500 font-medium flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-[#0D4744]" /> Walk to Gate:
                  </span>
                  <span className="font-bold text-[#1A1A1A]">
                    {selectedPOI.walkMinutes === 0 ? 'Inside Campus' : `${selectedPOI.walkMinutes} minutes`}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-stone-500 font-medium flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-[#E06D3B]" /> Route:
                  </span>
                  <span className="font-semibold text-stone-800 text-[11px] truncate max-w-[180px]">
                    {selectedPOI.gateAccess}
                  </span>
                </div>
              </div>

              {/* Verified Amenity Badges */}
              <div className="flex flex-wrap gap-1.5 mb-6">
                {selectedPOI.tags.map((tag, i) => (
                  <span
                    key={i}
                    className="px-2 py-0.5 rounded-md bg-[#F5F2EB] text-stone-700 text-[10px] font-bold border border-[#E8E4DC]"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>

            {/* Action Buttons */}
            <div className="space-y-2 pt-4 border-t border-[#E8E4DC]">
              {onAskAIBuddy && (
                <button
                  onClick={() =>
                    onAskAIBuddy(
                      `Tell me about living at ${selectedPOI.name} near ${collegeName}. What are student opinions on food, security, and rent contracts?`
                    )
                  }
                  className="w-full py-2.5 px-4 rounded-xl bg-[#0D4744] hover:bg-[#093533] text-white text-xs font-bold flex items-center justify-center gap-2 shadow-xs transition-colors"
                >
                  <Sparkles className="w-3.5 h-3.5 text-[#E06D3B]" />
                  <span>Ask Buddy About This Spot</span>
                </button>
              )}

              {onExploreAccommodations && (
                <button
                  onClick={onExploreAccommodations}
                  className="w-full py-2.5 px-4 rounded-xl bg-white border border-[#E8E4DC] hover:border-[#0D4744] text-[#1A1A1A] text-xs font-bold flex items-center justify-center gap-1.5 transition-colors"
                >
                  <span>Compare Accommodation Options</span>
                  <ChevronRight className="w-3.5 h-3.5 text-stone-400" />
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

