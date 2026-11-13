'use client';

import React, { useState, useMemo } from 'react';
import {
  Crown,
  Compass,
  MapPin,
  Building2,
  UtensilsCrossed,
  Train,
  ShieldCheck,
  Clock,
  ChevronRight,
  Sparkles,
  Award,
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
  coords: { x: number; y: number };
}

const DEFAULT_POIS: CampusSpatialPOI[] = [
  {
    id: 'central-campus',
    name: 'IISc / Central University — Sovereign Academic Concourse',
    category: 'campus',
    distanceToCampus: 'Academic Epicenter',
    walkMinutes: 0,
    gateAccess: 'Grand Portal & Heritage Library',
    priceNote: 'University Core',
    rating: 4.9,
    verified: true,
    address: 'CV Raman Rd, Bengaluru, Karnataka 560012',
    image: 'https://images.unsplash.com/photo-1541339907198-e08756dedf3f?auto=format&fit=crop&w=800&q=80',
    tags: ['Grand Concourse', '24/7 Archival Library', 'Scholars Hall', 'Campus Transit'],
    description: 'Central academic headquarters featuring 7-tier archival library, student council chambers, and private university transit hub.',
    coords: { x: 50, y: 50 },
  },
  {
    id: 'poi-cambridge-pg',
    name: 'Stanza Living — Cambridge House',
    category: 'pg',
    distanceToCampus: '250m from Portal 2',
    walkMinutes: 3,
    gateAccess: 'Portal 2 Pedestrian Boulevard',
    priceNote: '₹11,000/mo (Chef Prepared Dining)',
    rating: 4.8,
    verified: true,
    address: '88, 7th Cross, Koramangala 4th Block, Bengaluru',
    image: 'https://images.unsplash.com/photo-1555854877-bab0e564b8d5?auto=format&fit=crop&w=800&q=80',
    tags: ['Biometric Access', 'Fiber Wi-Fi', 'Artisanal Meals', 'Quiet Study Chambers'],
    description: 'Distinguished collegiate living featuring silent oak study bays, high-speed fiber connectivity, and sovereign perimeter security.',
    coords: { x: 34, y: 38 },
  },
  {
    id: 'poi-zolo-scholar',
    name: 'Zolo Scholar — Gentlemen Residency',
    category: 'hostel',
    distanceToCampus: '400m from Portal 1',
    walkMinutes: 5,
    gateAccess: 'Portal 1 via SG Palya Road',
    priceNote: '₹9,500/mo (Double Sharing)',
    rating: 4.6,
    verified: true,
    address: '14, Bhavani Nagar, SG Palya, Bengaluru',
    image: 'https://images.unsplash.com/photo-1595526114035-0d45ed16cfbf?auto=format&fit=crop&w=800&q=80',
    tags: ['Gentlemen Only', 'Power Reserve', 'Gymnasium', '24/7 Warden'],
    description: 'Curated for university scholars. Equipped with wellness gymnasium, full generator backup, and round-the-clock resident warden.',
    coords: { x: 68, y: 32 },
  },
  {
    id: 'poi-annapoorna-tiffin',
    name: 'Annapurna Royal Mess & Dining Service',
    category: 'food',
    distanceToCampus: '180m from Library Arch',
    walkMinutes: 2,
    gateAccess: 'Library Arch Boulevard',
    priceNote: '₹2,800/mo (Daily Gourmet Dabbas)',
    rating: 4.7,
    verified: true,
    address: '32/1, 1st Cross, Tavarekere Main Rd, Bengaluru',
    image: 'https://images.unsplash.com/photo-1613292443284-c772179f8006?auto=format&fit=crop&w=800&q=80',
    tags: ['Pure Vegetarian', 'Stainless Brass Prep', 'Monthly Subscription', 'Hygienic Standards'],
    description: 'Wholesome artisanal dining serving fresh hot phulkas, heritage lentils, organic rice and seasonal farm produce delivered to your doorstep.',
    coords: { x: 42, y: 64 },
  },
  {
    id: 'poi-metro-station',
    name: 'Koramangala Royal Transit Interchange',
    category: 'transit',
    distanceToCampus: '650m (Direct Boulevard)',
    walkMinutes: 8,
    gateAccess: 'Direct Ring Road Skywalk',
    priceNote: 'Regulated BMRCL Smart Card',
    rating: 4.8,
    verified: true,
    address: 'Hosur Main Road, Bengaluru',
    image: 'https://images.unsplash.com/photo-1517649763962-0c623266ddc0?auto=format&fit=crop&w=800&q=80',
    tags: ['Green & Pink Lines', 'Executive Feeder Shuttles', 'Student Concession', 'Chauffeur Stand'],
    description: 'Rapid transit interchange connecting to Kempegowda Central, MG Road, and southern tech corridors in under 20 minutes.',
    coords: { x: 74, y: 72 },
  },
  {
    id: 'poi-hive-co-living',
    name: 'The Hive — Sovereign Residences',
    category: 'pg',
    distanceToCampus: '500m from Main Portal',
    walkMinutes: 6,
    gateAccess: 'Main Portal via 4th Block',
    priceNote: '₹14,000/mo (Executive Studio)',
    rating: 4.9,
    verified: true,
    address: '112, 80 Feet Road, Koramangala 4th Block, Bengaluru',
    image: 'https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?auto=format&fit=crop&w=800&q=80',
    tags: ['Co-Living', 'Air Conditioned', 'Private Cafe', 'Rooftop Solarium'],
    description: 'Boutique serviced university suites featuring curated scholar salons, ergonomic oak desks, fiber internet, and biometric entry.',
    coords: { x: 25, y: 68 },
  },
];

interface CampusSpatialDeckProps {
  collegeName?: string;
  onExploreAccommodations?: () => void;
  onAskAIBuddy?: (prompt: string) => void;
}

export default function CampusSpatialDeck({
  collegeName = 'IISc / Bangalore Central Campus',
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
    <div className="royal-card rounded-sm overflow-hidden bg-white">
      {/* Top Header Banner */}
      <div className="p-5 border-b border-gold-DEFAULT/25 bg-gradient-to-r from-parchment-100 via-white to-parchment-100 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1 font-display text-[11px] text-gold-DEFAULT font-bold">
            <Compass className="w-4 h-4 text-gold-DEFAULT" />
            <span className="tracking-widest uppercase">SOVEREIGN CARTOGRAPHY · 1000M CAMPUS RADIUS</span>
          </div>
          <h2 className="text-2xl font-serif font-bold text-oxford-DEFAULT tracking-tight">
            Imperial Campus Radar: <span className="text-gold-600">{collegeName.split('/')[0].trim()}</span>
          </h2>
          <p className="font-serif-italic text-xs text-stone-600 mt-0.5">
            Interactive distance rings mapping verified residences, dining halls, and pedestrian campus portals.
          </p>
        </div>

        {/* Category Controls */}
        <div className="flex items-center gap-1.5 overflow-x-auto font-display text-[10px]">
          {[
            { id: 'all', label: 'ALL ESTATES' },
            { id: 'pg', label: 'PREMIER PGS' },
            { id: 'hostel', label: 'HOSTELS' },
            { id: 'food', label: 'DINING & MESS' },
            { id: 'transit', label: 'TRANSIT PORTALS' },
          ].map((cat) => (
            <button
              key={cat.id}
              onClick={() => setActiveCategory(cat.id as any)}
              className={`px-3 py-1.5 border transition-all shrink-0 rounded-sm ${
                activeCategory === cat.id
                  ? 'btn-oxford shadow-xs font-bold'
                  : 'bg-white border-gold-DEFAULT/30 text-stone-600 hover:text-oxford-DEFAULT hover:border-gold-DEFAULT'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>
      </div>

      {/* Main Split: Vector Astrolabe Map (Left 7) & Estate Archive Dossier (Right 5) */}
      <div className="grid grid-cols-1 lg:grid-cols-12">
        {/* Left: Astrolabe Vector Map */}
        <div className="lg:col-span-7 p-6 bg-parchment-50 relative flex items-center justify-center min-h-[420px] border-b lg:border-b-0 lg:border-r border-gold-DEFAULT/25 select-none">
          {/* Subtle Royal Radial Glow */}
          <div className="absolute inset-0 bg-light-royal opacity-60 pointer-events-none" />

          {/* Coordinate Crosshairs */}
          <div className="absolute inset-x-0 top-1/2 h-[1px] bg-gold-DEFAULT/20 pointer-events-none" />
          <div className="absolute inset-y-0 left-1/2 w-[1px] bg-gold-DEFAULT/20 pointer-events-none" />

          {/* Concentric Golden Astrolabe Rings */}
          <div className="relative w-80 h-80 sm:w-96 sm:h-96 rounded-full border border-gold-DEFAULT/35 flex items-center justify-center shadow-xs bg-white/40 backdrop-blur-[2px]">
            {/* 1000m Outer Ring */}
            <span className="absolute top-2 left-1/2 -translate-x-1/2 text-[9px] font-display text-stone-500 bg-white px-2 border border-gold-DEFAULT/30 shadow-xs">
              1000M · 12 MIN STROLL
            </span>

            {/* 500m Mid Ring */}
            <div className="w-56 h-56 sm:w-64 sm:h-64 rounded-full border border-gold-DEFAULT/40 flex items-center justify-center relative">
              <span className="absolute top-1 left-1/2 -translate-x-1/2 text-[9px] font-display text-stone-600 bg-white px-2 border border-gold-DEFAULT/30 shadow-xs">
                500M · 6 MIN
              </span>

              {/* 250m Inner Ring */}
              <div className="w-32 h-32 sm:w-36 sm:h-36 rounded-full border-2 border-gold-DEFAULT/60 flex items-center justify-center relative">
                <span className="absolute top-1 left-1/2 -translate-x-1/2 text-[9px] font-display text-oxford-DEFAULT bg-gold-100 px-2 border border-gold-DEFAULT font-bold shadow-xs">
                  250M · 3 MIN
                </span>
              </div>
            </div>

            {/* Render POI Nodes as Gilded Crest Badges */}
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
                      <span className="absolute -inset-2.5 rounded-full border-2 border-gold-DEFAULT animate-ping opacity-70" />
                    )}

                    <div
                      className={`w-7 h-7 border rounded-full flex items-center justify-center text-[10px] font-display transition-all ${
                        isCampus
                          ? 'btn-oxford shadow-md font-bold scale-110'
                          : isSelected
                          ? 'btn-gold shadow-gold-glow font-bold scale-125'
                          : 'bg-white border-gold-DEFAULT text-oxford-DEFAULT hover:border-gold-DEFAULT/80 hover:scale-110 shadow-xs'
                      }`}
                    >
                      {isCampus ? '🏛' : `${poi.walkMinutes}m`}
                    </div>

                    {/* Tooltip on hover */}
                    <div className="absolute bottom-full mb-2 hidden group-hover:flex flex-col items-center pointer-events-none z-30">
                      <span className="bg-oxford-DEFAULT text-white border border-gold-DEFAULT/40 px-2.5 py-1 text-[11px] font-serif whitespace-nowrap shadow-xl">
                        {poi.name} · {poi.walkMinutes} min stroll
                      </span>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Compass Rose Legend */}
          <div className="absolute bottom-3 left-3 text-[10px] font-display text-oxford-DEFAULT bg-white/95 p-2.5 border border-gold-DEFAULT/30 space-y-0.5 rounded-sm shadow-xs">
            <div className="font-bold text-gold-DEFAULT">CARTOGRAPHY · BENGALURU</div>
            <div className="text-stone-600">ORIGIN: CAMPUS MAIN CONCOURSE</div>
            <div className="font-semibold text-oxford-DEFAULT truncate max-w-[200px]">
              SELECTED: {selectedPOI.name}
            </div>
          </div>
        </div>

        {/* Right: Selected Node Inspection Dossier */}
        <div className="lg:col-span-5 p-6 bg-white flex flex-col justify-between space-y-5">
          <div>
            <div className="flex items-center justify-between font-display text-[10px] text-stone-500 border-b border-gold-DEFAULT/20 pb-2 mb-3">
              <span className="flex items-center gap-1.5 font-bold uppercase tracking-widest text-oxford-DEFAULT">
                <Crown className="w-3.5 h-3.5 text-gold-DEFAULT" />
                <span>ESTATE ARCHIVE DOSSIER</span>
              </span>
              <span className="royal-crest-tag">{selectedPOI.category}</span>
            </div>

            <h3 className="text-xl font-serif font-bold text-oxford-DEFAULT tracking-tight leading-snug">
              {selectedPOI.name}
            </h3>

            <div className="mt-2 text-xs font-serif-italic text-stone-600 flex items-center gap-2">
              <MapPin className="w-3.5 h-3.5 text-gold-DEFAULT shrink-0" />
              <span>{selectedPOI.address}</span>
            </div>

            {/* Quick Metrics Matrix */}
            <div className="grid grid-cols-2 gap-3 mt-4 font-serif text-xs">
              <div className="border border-gold-DEFAULT/25 bg-parchment-50 p-3 rounded-sm">
                <div className="text-[10px] font-display text-stone-500 uppercase tracking-wider">PEDESTRIAN DISTANCE</div>
                <div className="text-oxford-DEFAULT font-bold mt-0.5 flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-gold-DEFAULT" />
                  <span>{selectedPOI.walkMinutes} MIN STROLL</span>
                </div>
              </div>

              <div className="border border-gold-DEFAULT/25 bg-parchment-50 p-3 rounded-sm">
                <div className="text-[10px] font-display text-stone-500 uppercase tracking-wider">TARIFF SCHEDULE</div>
                <div className="text-oxford-DEFAULT font-bold mt-0.5 font-tabular">
                  {selectedPOI.priceNote}
                </div>
              </div>
            </div>

            {/* Description & Tags */}
            <p className="mt-4 text-xs text-stone-600 leading-relaxed font-serif">
              {selectedPOI.description}
            </p>

            <div className="mt-4 flex flex-wrap gap-1.5">
              {selectedPOI.tags.map((tag, i) => (
                <span key={i} className="royal-crest-tag text-[9px]">
                  {tag}
                </span>
              ))}
            </div>
          </div>

          {/* Dossier Bottom Actions */}
          <div className="pt-4 border-t border-gold-DEFAULT/20 flex items-center justify-between gap-3 font-display text-xs">
            <button
              type="button"
              onClick={() => onAskAIBuddy?.(`Inquire regarding ${selectedPOI.name} and provide concierge guidance for Christ/IISc scholars.`)}
              className="px-3.5 py-2 border border-gold-DEFAULT/40 hover:border-gold-DEFAULT text-oxford-DEFAULT transition-colors rounded-sm bg-parchment-50"
            >
              QUERY CONCIERGE
            </button>

            <button
              type="button"
              onClick={onExploreAccommodations}
              className="px-4 py-2 btn-oxford rounded-sm flex items-center gap-1.5"
            >
              <span>VIEW RESIDENCES</span>
              <ChevronRight className="w-4 h-4 text-gold-DEFAULT" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
