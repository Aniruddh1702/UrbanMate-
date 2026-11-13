'use client';

import React, { useState } from 'react';
import {
  Crown,
  Bus,
  Navigation,
  Clock,
  ShieldCheck,
  Train,
  PhoneCall,
  ChevronRight,
  Shield,
} from 'lucide-react';

interface TransitOption {
  id: string;
  campusName: string;
  fromLocality: string;
  mode: 'metro' | 'bus' | 'autorickshaw' | 'walking';
  title: string;
  durationMins: number;
  costRange: string;
  frequency: string;
  safetyScore: number;
  steps: string[];
}

const SAMPLE_TRANSIT_ROUTES: TransitOption[] = [
  {
    id: 'tr-1',
    campusName: 'IISc / Central Campus',
    fromLocality: 'Koramangala 4th Block',
    mode: 'bus',
    title: 'BMTC Feeder 342F / 340 (Direct Boulevard)',
    durationMins: 15,
    costRange: '₹12 - ₹18 (Student Concession)',
    frequency: 'Interval: 8 mins',
    safetyScore: 5,
    steps: [
      'Board at Koramangala BDA Complex Terminal',
      'Direct transit via 80ft Boulevard to SG Palya Portal',
      '2-minute walk into University Main Gate',
    ],
  },
  {
    id: 'tr-2',
    campusName: 'IISc / Central Campus',
    fromLocality: 'BTM Layout 2nd Stage',
    mode: 'autorickshaw',
    title: 'Regulated Shared Auto-Rickshaw Stand',
    durationMins: 10,
    costRange: '₹30 - ₹40 (Standard Regulated Tariff)',
    frequency: 'Continuous at stand',
    safetyScore: 4,
    steps: [
      'Take shared auto from Udupi Garden Junction stand',
      'Direct drop outside Dairy Circle Portal Underpass',
    ],
  },
  {
    id: 'tr-3',
    campusName: 'PES University (RR Campus)',
    fromLocality: 'Banashankari 3rd Stage',
    mode: 'metro',
    title: 'Namma Metro (Purple Line) to Nayandahalli',
    durationMins: 20,
    costRange: '₹22 with Metro Smart Card',
    frequency: 'Interval: 5 mins',
    safetyScore: 5,
    steps: [
      'Board Purple Line heading towards Kengeri',
      'De-board at Nayandahalli Metro Station',
      'E-rickshaw feeder directly to North Portal (₹15)',
    ],
  },
  {
    id: 'tr-4',
    campusName: 'St. Joseph\'s University',
    fromLocality: 'Indiranagar',
    mode: 'metro',
    title: 'Namma Metro (Purple Line) to MG Road',
    durationMins: 18,
    costRange: '₹18 with Metro Smart Card',
    frequency: 'Interval: 4 mins',
    safetyScore: 5,
    steps: [
      'Board at Indiranagar Metro Station',
      'De-board at MG Road / Trinity Station',
      '600m brisk stroll along Langford Road Boulevard',
    ],
  },
];

export default function CampusTransitWidget() {
  const [selectedCampus, setSelectedCampus] = useState<string>('all');

  const filteredRoutes = SAMPLE_TRANSIT_ROUTES.filter((r) => {
    if (selectedCampus === 'all') return true;
    return r.campusName.toLowerCase().includes(selectedCampus.toLowerCase());
  });

  return (
    <section id="transit" className="py-8 bg-[#FAF8F5] text-oxford-DEFAULT font-sans border-t border-gold-DEFAULT/20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 gap-4 border-b border-gold-DEFAULT/25 pb-5">
          <div>
            <div className="flex items-center gap-2 font-display text-[11px] text-gold-DEFAULT mb-1 uppercase tracking-widest font-bold">
              <Navigation className="w-4 h-4" />
              <span>TRANSIT CORRIDORS // METROPOLITAN COMMUTE</span>
            </div>
            <h2 className="text-3xl font-serif font-bold tracking-tight text-oxford-DEFAULT">
              Campus Transit Schedules & Regulated Fares
            </h2>
            <p className="font-serif-italic text-sm text-stone-600 mt-1">
              BMTC bus lines, Namma Metro headways, and standard non-surge auto fares for university scholars.
            </p>
          </div>

          <div className="flex items-center gap-2 font-display text-xs">
            <span className="text-stone-500 uppercase text-[10px]">SELECT CAMPUS:</span>
            <select
              value={selectedCampus}
              onChange={(e) => setSelectedCampus(e.target.value)}
              className="bg-white border border-gold-DEFAULT/40 text-oxford-DEFAULT text-xs px-3 py-2 rounded-sm outline-none focus:border-gold-DEFAULT font-sans shadow-xs"
            >
              <option value="all">ALL UNIVERSITY CAMPUSES</option>
              <option value="IISc">IISc / Central Campus</option>
              <option value="PES">PES University</option>
              <option value="Joseph">St. Joseph&apos;s University</option>
            </select>
          </div>
        </div>

        {/* Sovereign Night Safety & SOS Protocol Deck */}
        <div className="mb-8 border border-gold-DEFAULT/35 bg-oxford-DEFAULT text-white p-6 rounded-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-6 shadow-xl">
          <div className="flex items-start gap-4">
            <div className="w-10 h-10 rounded-full border border-gold-DEFAULT/50 bg-[#162A45] flex items-center justify-center text-gold-DEFAULT shrink-0 shadow-md">
              <Shield className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-serif text-lg font-bold text-white">
                  24/7 Sovereign Scholar Safety Net & Night Commute
                </span>
                <span className="royal-crest-tag text-[9px] bg-white text-oxford-DEFAULT font-bold">
                  MONITORED
                </span>
              </div>
              <p className="text-xs font-serif-italic text-gold-200 mt-1 leading-relaxed">
                Campus portals are staffed with verified wardens around the clock. Access immediate national emergency dispatch and university security booths.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0 font-display text-xs">
            <a
              href="tel:112"
              className="px-4 py-2 bg-rose-600 hover:bg-rose-500 text-white font-bold flex items-center gap-1.5 rounded-sm shadow-sm transition-colors"
            >
              <PhoneCall className="w-3.5 h-3.5" />
              <span>NATIONAL SOS (112)</span>
            </a>
            <a
              href="tel:1091"
              className="px-4 py-2 border border-gold-DEFAULT/40 bg-white text-oxford-DEFAULT font-bold flex items-center gap-1.5 rounded-sm transition-colors"
            >
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
              <span>WOMEN (1091)</span>
            </a>
            <a
              href="tel:+918040129100"
              className="px-4 py-2 btn-gold rounded-sm hidden sm:inline-block"
            >
              CAMPUS BOOTH
            </a>
          </div>
        </div>

        {/* Routes Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filteredRoutes.map((route) => {
            const ModeIcon =
              route.mode === 'metro'
                ? Train
                : route.mode === 'bus'
                ? Bus
                : Navigation;

            return (
              <div
                key={route.id}
                className="royal-card bg-white p-5 rounded-sm flex flex-col justify-between space-y-4"
              >
                <div>
                  <div className="flex items-start justify-between gap-2 mb-3">
                    <div className="flex items-center gap-3">
                      <div className="p-2 border border-gold-DEFAULT/30 bg-gold-50 text-gold-DEFAULT rounded-sm">
                        <ModeIcon className="w-5 h-5" />
                      </div>
                      <div>
                        <h4 className="font-serif font-bold text-base text-oxford-DEFAULT">{route.title}</h4>
                        <div className="text-xs font-serif-italic text-stone-600">
                          {route.fromLocality} &rarr; <span className="text-oxford-DEFAULT font-bold">{route.campusName}</span>
                        </div>
                      </div>
                    </div>

                    <span className="royal-crest-tag text-[9px]">
                      SAFETY: {route.safetyScore}/5
                    </span>
                  </div>

                  {/* Metrics Table */}
                  <div className="grid grid-cols-3 border border-gold-DEFAULT/25 bg-parchment-50 text-xs font-serif py-2 px-3 my-3 rounded-sm">
                    <div>
                      <span className="text-[10px] font-display text-stone-500 block uppercase">EST. TIME</span>
                      <span className="text-oxford-DEFAULT font-bold flex items-center gap-1 mt-0.5">
                        <Clock className="w-3 h-3 text-gold-DEFAULT" />
                        {route.durationMins} MINS
                      </span>
                    </div>
                    <div className="border-x border-gold-DEFAULT/20 px-3">
                      <span className="text-[10px] font-display text-stone-500 block uppercase">FAIR TARIFF</span>
                      <span className="text-oxford-DEFAULT font-bold mt-0.5 block">{route.costRange}</span>
                    </div>
                    <div className="pl-3">
                      <span className="text-[10px] font-display text-stone-500 block uppercase">FREQUENCY</span>
                      <span className="text-stone-700 mt-0.5 block">{route.frequency}</span>
                    </div>
                  </div>

                  {/* Route Steps */}
                  <div className="space-y-1.5 font-serif text-xs text-stone-700">
                    <span className="text-[10px] font-display uppercase text-gold-DEFAULT font-bold tracking-wider block">ROUTE WAYPOINTS:</span>
                    {route.steps.map((st, i) => (
                      <div key={i} className="flex items-start gap-2 text-stone-700">
                        <span className="text-oxford-DEFAULT font-bold font-display text-[10px]">0{i + 1}.</span>
                        <span className="font-serif leading-relaxed">{st}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="pt-3 border-t border-gold-DEFAULT/20 flex items-center justify-between text-xs font-serif-italic text-stone-600">
                  <span>Regulated by BMTC / BMRCL</span>
                  <button
                    type="button"
                    onClick={() => {
                      window.dispatchEvent(
                        new CustomEvent('open-ai-buddy', {
                          detail: { prompt: `Give me night commute safety tips and alternative routes for ${route.title}` },
                        })
                      );
                    }}
                    className="text-oxford-DEFAULT font-display font-bold hover:underline flex items-center gap-1 text-[11px]"
                  >
                    <span>ANALYZE ROUTE</span>
                    <ChevronRight className="w-3 h-3 text-gold-DEFAULT" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
