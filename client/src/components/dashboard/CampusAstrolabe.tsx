'use client';

import React, { useState } from 'react';
import { Compass, MapPin, Navigation, School, Coffee, BookOpen, Shield, Bus, ArrowUpRight } from 'lucide-react';

interface POI {
  id: string;
  name: string;
  category: 'residence' | 'food' | 'study' | 'transit' | 'safety';
  distanceMeters: number;
  walkMinutes: number;
  angleDeg: number; // for radial positioning
  description: string;
  highlight: string;
}

export default function CampusAstrolabe() {
  const [activePoiId, setActivePoiId] = useState<string>('poi_1');

  const pois: POI[] = [
    {
      id: 'poi_1',
      name: 'Heritage Scholars House (Boys PG)',
      category: 'residence',
      distanceMeters: 280,
      walkMinutes: 4,
      angleDeg: 45,
      description: 'Air-conditioned double sharing with biometric entry and North/South mess.',
      highlight: 'Top Rated Vetted Stay',
    },
    {
      id: 'poi_2',
      name: 'Christ University Central Library & Knowledge Centre',
      category: 'study',
      distanceMeters: 150,
      walkMinutes: 2,
      angleDeg: 120,
      description: 'Open till 10 PM on weekdays with high-speed academic WiFi and study carrels.',
      highlight: 'Silent Study Desks Available',
    },
    {
      id: 'poi_3',
      name: 'Annapurna Homestyle Tiffin Mess',
      category: 'food',
      distanceMeters: 420,
      walkMinutes: 6,
      angleDeg: 210,
      description: 'Pure-veg thali subscription with fresh chapatis delivered to hostel gates.',
      highlight: '₹2,800/mo Student Plan',
    },
    {
      id: 'poi_4',
      name: 'Dairy Circle BMTC Bus Junction',
      category: 'transit',
      distanceMeters: 650,
      walkMinutes: 8,
      angleDeg: 300,
      description: 'Direct routes 343, 365, and Big10 to Electronic City and Majestic.',
      highlight: 'Every 7 mins frequency',
    },
    {
      id: 'poi_5',
      name: 'Hoysala Police Night Patrol Post (SG Palya)',
      category: 'safety',
      distanceMeters: 380,
      walkMinutes: 5,
      angleDeg: 350,
      description: '24/7 Karnataka Police surveillance post with lit pedestrian streetlights.',
      highlight: 'Safe Night Corridor',
    },
  ];

  const activePoi = pois.find((p) => p.id === activePoiId) || pois[0];

  const getCategoryColor = (cat: POI['category']) => {
    switch (cat) {
      case 'residence': return 'bg-terracotta text-white border-white';
      case 'food': return 'bg-amber-600 text-white border-white';
      case 'study': return 'bg-blue-600 text-white border-white';
      case 'transit': return 'bg-sage text-white border-white';
      case 'safety': return 'bg-red-600 text-white border-white';
    }
  };

  return (
    <div className="editorial-card p-6 bg-white space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-sand-200 pb-3">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-ink text-sand-100 flex items-center justify-center">
            <Compass className="w-4 h-4 text-terracotta" />
          </div>
          <div>
            <h2 className="font-serif text-lg font-bold text-ink">Campus Radial Spatial Deck</h2>
            <p className="text-[11px] text-ink-500">Interactive walkability radar centered on Christ University</p>
          </div>
        </div>

        <div className="flex items-center gap-2 text-[10px] font-semibold text-ink-600">
          <span className="flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-terracotta"></span> Stays
          </span>
          <span className="flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-amber-600"></span> Food
          </span>
          <span className="flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-sage"></span> Transit
          </span>
          <span className="flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-blue-600"></span> Study
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
        {/* Radar Graphic Canvas */}
        <div className="lg:col-span-7 flex justify-center py-2">
          <div className="relative w-64 h-64 sm:w-72 sm:h-72 rounded-full border border-sand-300 bg-sand-50/70 flex items-center justify-center shadow-inner overflow-hidden">
            {/* Concentric distance rings */}
            <div className="absolute inset-4 rounded-full border border-dashed border-sand-300 flex items-center justify-center pointer-events-none">
              <span className="absolute top-1 text-[9px] font-mono text-sand-400">1000m</span>
            </div>
            <div className="absolute inset-14 rounded-full border border-dashed border-sand-300 flex items-center justify-center pointer-events-none">
              <span className="absolute top-1 text-[9px] font-mono text-sand-400">500m</span>
            </div>
            <div className="absolute inset-24 rounded-full border border-dashed border-sand-300 flex items-center justify-center pointer-events-none">
              <span className="absolute top-1 text-[9px] font-mono text-sand-400">250m</span>
            </div>

            {/* Crosshairs */}
            <div className="absolute inset-x-0 top-1/2 h-px bg-sand-300/80 pointer-events-none" />
            <div className="absolute inset-y-0 left-1/2 w-px bg-sand-300/80 pointer-events-none" />

            {/* Center: University Anchor */}
            <div className="relative z-10 w-9 h-9 rounded-full bg-ink text-sand-100 flex items-center justify-center shadow-md border-2 border-white">
              <School className="w-4 h-4 text-sand-100" />
            </div>

            {/* Clickable POI Markers */}
            {pois.map((poi) => {
              // Convert polar to cartesian
              const radiusPercent = (poi.distanceMeters / 1000) * 40; // 0 to 40% from center
              const rad = (poi.angleDeg * Math.PI) / 180;
              const leftPercent = 50 + radiusPercent * Math.cos(rad);
              const topPercent = 50 + radiusPercent * Math.sin(rad);

              const isSelected = activePoiId === poi.id;

              return (
                <button
                  key={poi.id}
                  onClick={() => setActivePoiId(poi.id)}
                  style={{ left: `${leftPercent}%`, top: `${topPercent}%` }}
                  className={`absolute -translate-x-1/2 -translate-y-1/2 z-20 transition-transform ${
                    isSelected ? 'scale-125 z-30' : 'hover:scale-110'
                  }`}
                  title={`${poi.name} (${poi.walkMinutes} min walk)`}
                >
                  <div
                    className={`w-6 h-6 rounded-full flex items-center justify-center shadow-md border-2 ${getCategoryColor(
                      poi.category
                    )}`}
                  >
                    <span className="text-[10px] font-bold">
                      {poi.category === 'residence' ? 'H' : poi.category === 'food' ? 'F' : poi.category === 'transit' ? 'T' : 'S'}
                    </span>
                  </div>
                  {isSelected && (
                    <span className="absolute -bottom-4 left-1/2 -translate-x-1/2 whitespace-nowrap px-1.5 py-0.5 bg-ink text-white text-[9px] rounded font-medium shadow-sm">
                      {poi.walkMinutes}m walk
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* POI Inspector Dossier */}
        <div className="lg:col-span-5 p-4 bg-sand-50 rounded-xl border border-sand-200 space-y-3">
          <div className="flex items-center justify-between">
            <span className="editorial-badge bg-white text-ink-700 text-[10px] border border-sand-200">
              {activePoi.category.toUpperCase()} NODE
            </span>
            <span className="text-xs font-bold text-terracotta">
              {activePoi.walkMinutes} min walking • {activePoi.distanceMeters}m
            </span>
          </div>

          <div>
            <h3 className="font-serif font-bold text-base text-ink mb-1">
              {activePoi.name}
            </h3>
            <p className="text-xs text-ink-600 leading-relaxed">
              {activePoi.description}
            </p>
          </div>

          <div className="p-2.5 bg-white rounded-lg border border-sand-200 flex items-center justify-between text-xs">
            <span className="text-ink-500 font-medium">{activePoi.highlight}</span>
            <span className="text-sage-700 font-semibold flex items-center gap-1">
              Pedestrian Safe
            </span>
          </div>

          <div className="pt-2 flex items-center gap-2">
            <a
              href={`https://maps.google.com/?q=${encodeURIComponent(activePoi.name + ' Bengaluru')}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1 flex items-center justify-center gap-1.5 py-2 bg-ink text-sand-100 rounded-lg text-xs font-semibold hover:bg-terracotta transition-colors shadow-sm"
            >
              <span>Launch Live Directions</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}

