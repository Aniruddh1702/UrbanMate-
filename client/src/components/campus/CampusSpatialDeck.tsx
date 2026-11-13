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
  Layers,
  Eye,
  CheckCircle2,
  Navigation,
  Radio,
  Crosshair,
} from 'lucide-react';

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
    name: 'IISc / Central Campus — Academic Hub',
    category: 'campus',
    distanceToCampus: 'Campus Epicenter',
    walkMinutes: 0,
    gateAccess: 'Main Gate & Library Concourse',
    priceNote: 'University Core',
    rating: 4.9,
    verified: true,
    address: 'CV Raman Rd, Bengaluru, Karnataka 560012',
    image: 'https://images.unsplash.com/photo-1541339907198-e08756dedf3f?auto=format&fit=crop&w=800&q=80',
    tags: ['Main Concourse', 'Central Library', 'Research Labs', 'Shuttle Terminal'],
    description: 'Central academic headquarters with 24/7 digital library, research labs, student council helpdesk, and campus transit node.',
    coords: { x: 50, y: 50 },
  },
  {
    id: 'poi-cambridge-pg',
    name: 'Stanza Living — Cambridge House',
    category: 'pg',
    distanceToCampus: '250m from Gate 2',
    walkMinutes: 3,
    gateAccess: 'Gate 2 Pedestrian Corridor',
    priceNote: '₹11,000/mo (3x Meals)',
    rating: 4.8,
    verified: true,
    address: '88, 7th Cross, Koramangala 4th Block, Bengaluru',
    image: 'https://images.unsplash.com/photo-1555854877-bab0e564b8d5?auto=format&fit=crop&w=800&q=80',
    tags: ['Biometric Entry', '100 Mbps Wi-Fi', 'Daily Meals', 'Quiet Study Bay'],
    description: 'High-rated verified student living with dedicated quiet study bays, high-speed fiber, and biometric perimeter access.',
    coords: { x: 34, y: 38 },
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
    id: 'poi-annapoorna-tiffin',
    name: 'Annapoorna Student Mess & Dabba Service',
    category: 'food',
    distanceToCampus: '180m from Library Gate',
    walkMinutes: 2,
    gateAccess: 'Library Gate Back Alley',
    priceNote: '₹2,800/mo (Lunch + Dinner)',
    rating: 4.7,
    verified: true,
    address: '32/1, 1st Cross, Tavarekere Main Rd, Bengaluru',
    image: 'https://images.unsplash.com/photo-1613292443284-c772179f8006?auto=format&fit=crop&w=800&q=80',
    tags: ['Pure Veg Option', 'Clean Stainless Kitchen', 'Monthly Tiffin', 'Hygienic Prep'],
    description: 'Student-favourite subscription mess offering wholesome hot rotis, lentils, rice and seasonal vegetables with doorstep tiffin delivery.',
    coords: { x: 42, y: 64 },
  },
  {
    id: 'poi-metro-station',
    name: 'Koramangala / Dairy Circle Metro Hub',
    category: 'transit',
    distanceToCampus: '650m (Direct Pathway)',
    walkMinutes: 8,
    gateAccess: 'Direct via Ring Road Skywalk',
    priceNote: '₹20–₹45 Metro Fare',
    rating: 4.8,
    verified: true,
    address: 'Hosur Main Road, Bengaluru',
    image: 'https://images.unsplash.com/photo-1517649763962-0c623266ddc0?auto=format&fit=crop&w=800&q=80',
    tags: ['Green Line / Pink Line', 'Feeder Shuttles', 'Smart Card Concession', 'Auto Stand'],
    description: 'Rapid transit interchange connecting to Kempegowda Majestic Terminal, MG Road, and Electronic City corridor in under 25 minutes.',
    coords: { x: 74, y: 72 },
  },
  {
    id: 'poi-hive-co-living',
    name: 'The Hive — Academic Residences',
    category: 'pg',
    distanceToCampus: '500m from Main Gate',
    walkMinutes: 6,
    gateAccess: 'Main Gate via 5th Block',
    priceNote: '₹14,000/mo (Single Studio)',
    rating: 4.9,
    verified: true,
    address: '112, 80 Feet Road, Koramangala 4th Block, Bengaluru',
    image: 'https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?auto=format&fit=crop&w=800&q=80',
    tags: ['Co-Ed Living', 'Air Conditioned', 'Cafeteria Onsite', 'Rooftop Lounge'],
    description: 'Boutique serviced student living with curated community events, modern acoustic workstations, high-speed fiber, and biometric security.',
    coords: { x: 25, y: 68 },
  },
];

interface CampusSpatialDeckProps {
  collegeName?: string;
  onExploreAccommodations?: () => void;
  onAskAIBuddy?: (prompt: string) => void;
}

export default function CampusSpatialDeck({
  collegeName = 'IISc / Bangalore Campus',
  onExploreAccommodations,
  onAskAIBuddy,
}: CampusSpatialDeckProps) {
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
    <div className="terminal-card rounded-sm overflow-hidden border border-surface-border bg-surface-raised">
      {/* Top Telemetry Header */}
      <div className="p-4 border-b border-surface-border bg-[#0C0E14] flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2 mb-1 font-mono text-[11px]">
            <span className="flex items-center gap-1.5 text-signal-amber font-semibold">
              <Crosshair className="w-3.5 h-3.5" />
              <span>SPATIAL_ISOCHRONE_ENGINE</span>
            </span>
            <span className="text-steel-600">|</span>
            <span className="text-steel-400">1000M CAMPUS RADAR</span>
          </div>
          <h2 className="text-base font-semibold text-white tracking-tight">
            Campus Walking Perimeters: <span className="text-signal-amber">{collegeName.split('(')[0].trim()}</span>
          </h2>
        </div>

        {/* Category Controls */}
        <div className="flex items-center gap-1.5 overflow-x-auto font-mono text-[11px]">
          {[
            { id: 'all', label: 'ALL_NODES' },
            { id: 'pg', label: 'PGS' },
            { id: 'hostel', label: 'HOSTELS' },
            { id: 'food', label: 'MESS_TIFFIN' },
            { id: 'transit', label: 'TRANSIT' },
          ].map((cat) => (
            <button
              key={cat.id}
              onClick={() => setActiveCategory(cat.id as any)}
              className={`px-2.5 py-1 border transition-colors shrink-0 ${
                activeCategory === cat.id
                  ? 'bg-signal-amber text-obsidian-950 font-bold border-signal-amber'
                  : 'bg-[#090A0D] border-surface-border text-steel-400 hover:text-white hover:border-steel-600'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>
      </div>

      {/* Main Split Workbench: Radar Isochrone (Left 7 cols) & POI Dossier (Right 5 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12">
        {/* Left: Vector Radar Canvas */}
        <div className="lg:col-span-7 p-6 bg-[#090A0D] relative flex items-center justify-center min-h-[420px] border-b lg:border-b-0 lg:border-r border-surface-border select-none">
          {/* Subtle Grid Lines */}
          <div className="absolute inset-0 bg-grid-pattern opacity-40 pointer-events-none" />

          {/* Coordinate Crosshairs */}
          <div className="absolute inset-x-0 top-1/2 h-[1px] bg-surface-border pointer-events-none" />
          <div className="absolute inset-y-0 left-1/2 w-[1px] bg-surface-border pointer-events-none" />

          {/* Concentric Walking Isochrone Rings */}
          <div className="relative w-80 h-80 sm:w-96 sm:h-96 rounded-full border border-surface-border flex items-center justify-center">
            {/* 1000m Outer Ring */}
            <span className="absolute top-2 left-1/2 -translate-x-1/2 text-[9px] font-mono text-steel-600 bg-[#090A0D] px-1 border border-surface-border">
              1000M // 12 MIN WALK
            </span>

            {/* 500m Mid Ring */}
            <div className="w-56 h-56 sm:w-64 sm:h-64 rounded-full border border-surface-border/80 flex items-center justify-center relative">
              <span className="absolute top-1 left-1/2 -translate-x-1/2 text-[9px] font-mono text-steel-600 bg-[#090A0D] px-1 border border-surface-border">
                500M // 6 MIN
              </span>

              {/* 250m Inner Ring */}
              <div className="w-32 h-32 sm:w-36 sm:h-36 rounded-full border border-signal-amber/30 flex items-center justify-center relative">
                <span className="absolute top-1 left-1/2 -translate-x-1/2 text-[9px] font-mono text-signal-amber/80 bg-[#090A0D] px-1 border border-surface-border">
                  250M // 3 MIN
                </span>
              </div>
            </div>

            {/* Render POI Nodes */}
            {filteredPOIs.map((poi) => {
              const isSelected = poi.id === selectedPOIId;
              const isCampus = poi.category === 'campus';

              return (
                <button
                  key={poi.id}
                  type="button"
                  onClick={() => setSelectedPOIId(poi.id)}
                  style={{
                    left: `${poi.coords.x}%`,
                    top: `${poi.coords.y}%`,
                  }}
                  className={`absolute -translate-x-1/2 -translate-y-1/2 group z-20 focus:outline-none`}
                >
                  <div className="relative flex items-center justify-center">
                    {/* Ring highlight when active */}
                    {isSelected && (
                      <span className="absolute -inset-2 rounded-full border border-signal-amber animate-ping opacity-75" />
                    )}

                    <div
                      className={`w-6 h-6 border flex items-center justify-center text-[10px] font-mono transition-transform ${
                        isCampus
                          ? 'bg-signal-amber border-signal-amber text-obsidian-950 font-bold'
                          : isSelected
                          ? 'bg-white text-obsidian-950 border-white font-bold scale-110'
                          : 'bg-[#111319] border-surface-border text-steel-300 hover:border-signal-amber hover:text-white'
                      }`}
                    >
                      {isCampus ? 'HQ' : poi.walkMinutes}m
                    </div>

                    {/* Tooltip on hover */}
                    <div className="absolute bottom-full mb-1.5 hidden group-hover:flex flex-col items-center pointer-events-none z-30">
                      <span className="bg-[#0C0E14] border border-surface-border px-2 py-1 text-[10px] font-mono text-white whitespace-nowrap shadow-panel">
                        {poi.name} · {poi.walkMinutes}m walk
                      </span>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Compass Rose / Telemetry legend */}
          <div className="absolute bottom-3 left-3 text-[10px] font-mono text-steel-500 bg-[#0C0E14]/90 p-2 border border-surface-border space-y-0.5">
            <div>RADAR: CONCENTRIC ISOCHRONES</div>
            <div>ORIGIN: IISc CAMPUS CONCOURSE</div>
            <div className="text-signal-amber">ACTIVE: {selectedPOI.name.slice(0, 24)}...</div>
          </div>
        </div>

        {/* Right: Selected Node Inspection Dossier */}
        <div className="lg:col-span-5 p-6 bg-surface-raised flex flex-col justify-between space-y-4">
          <div>
            <div className="flex items-center justify-between font-mono text-[10px] text-steel-400 mb-2 border-b border-surface-border pb-2">
              <span className="text-signal-amber uppercase tracking-wider">// NODE_INSPECTION_DOSSIER</span>
              <span className="meta-tag">{selectedPOI.category.toUpperCase()}</span>
            </div>

            <h3 className="text-base font-semibold text-white tracking-tight leading-snug">
              {selectedPOI.name}
            </h3>

            <div className="mt-2 text-xs text-steel-400 flex items-center gap-2">
              <MapPin className="w-3.5 h-3.5 text-signal-amber shrink-0" />
              <span>{selectedPOI.address}</span>
            </div>

            {/* Quick Metrics Matrix */}
            <div className="grid grid-cols-2 gap-2 mt-4 font-mono text-xs">
              <div className="border border-surface-border bg-[#0C0E14] p-2.5">
                <div className="text-[10px] text-steel-500 uppercase">PEDESTRIAN_TIME</div>
                <div className="text-white font-semibold mt-0.5 flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-signal-amber" />
                  <span>{selectedPOI.walkMinutes} MIN WALK</span>
                </div>
              </div>

              <div className="border border-surface-border bg-[#0C0E14] p-2.5">
                <div className="text-[10px] text-steel-500 uppercase">RATE_ESTIMATE</div>
                <div className="text-signal-emerald font-semibold mt-0.5">
                  {selectedPOI.priceNote}
                </div>
              </div>
            </div>

            {/* Description & Tags */}
            <p className="mt-4 text-xs text-steel-300 leading-relaxed font-sans">
              {selectedPOI.description}
            </p>

            <div className="mt-4 flex flex-wrap gap-1.5">
              {selectedPOI.tags.map((tag, i) => (
                <span key={i} className="meta-tag text-[10px]">
                  {tag}
                </span>
              ))}
            </div>
          </div>

          {/* Dossier Bottom Actions */}
          <div className="pt-4 border-t border-surface-border flex items-center justify-between gap-3 font-mono text-xs">
            <button
              type="button"
              onClick={() => onAskAIBuddy?.(`Tell me about ${selectedPOI.name} and how it compares to other options near campus`)}
              className="px-3 py-2 border border-surface-border hover:border-signal-cyan text-steel-300 hover:text-white transition-colors"
            >
              QUERY_BUDDY
            </button>

            <button
              type="button"
              onClick={onExploreAccommodations}
              className="px-4 py-2 bg-signal-amber hover:bg-amber-400 text-obsidian-950 font-bold transition-colors flex items-center gap-1.5"
            >
              <span>DISPATCH_LISTINGS</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
