'use client';

import React, { useState } from 'react';
import {
  Bus,
  Navigation,
  Clock,
  ShieldCheck,
  IndianRupee,
  Train,
  PhoneCall,
  AlertTriangle,
  Radio,
  ExternalLink,
  ChevronRight,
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
    title: 'BMTC Feeder 342F / 340 (Direct)',
    durationMins: 15,
    costRange: '₹12 - ₹18 (Student Pass Valid)',
    frequency: 'Headway: 8 mins',
    safetyScore: 5,
    steps: [
      'Board at Koramangala BDA Complex Stop',
      'Direct transit via 80ft Road to SG Palya Gate',
      '2-minute walk into Campus Gate 1',
    ],
  },
  {
    id: 'tr-2',
    campusName: 'IISc / Central Campus',
    fromLocality: 'BTM Layout 2nd Stage',
    mode: 'autorickshaw',
    title: 'Shared Auto-Rickshaw Line',
    durationMins: 10,
    costRange: '₹30 - ₹40 (Standard Shared Tariff)',
    frequency: 'Continuous at stand',
    safetyScore: 4,
    steps: [
      'Take shared auto from Udupi Garden Junction stand',
      'Direct drop outside Dairy Circle underpass gate',
    ],
  },
  {
    id: 'tr-3',
    campusName: 'PES University (RR Campus)',
    fromLocality: 'Banashankari 3rd Stage',
    mode: 'metro',
    title: 'Namma Metro (Purple Line) to Nayandahalli',
    durationMins: 20,
    costRange: '₹22 with Namma Card',
    frequency: 'Headway: 5 mins',
    safetyScore: 5,
    steps: [
      'Board Purple Line heading towards Kengeri',
      'De-board at Nayandahalli Metro Station',
      'E-rickshaw feeder directly to North Gate (₹15)',
    ],
  },
  {
    id: 'tr-4',
    campusName: 'St. Joseph\'s University',
    fromLocality: 'Indiranagar',
    mode: 'metro',
    title: 'Namma Metro (Purple Line) to MG Road',
    durationMins: 18,
    costRange: '₹18 with Namma Card',
    frequency: 'Headway: 4 mins',
    safetyScore: 5,
    steps: [
      'Board at Indiranagar Metro Station',
      'De-board at MG Road / Trinity Station',
      '600m brisk walk along Langford Road corridor',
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
    <section id="transit" className="py-8 bg-[#090A0D] text-steel-100 font-sans border-t border-surface-border">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-6 gap-4 border-b border-surface-border pb-4">
          <div>
            <div className="flex items-center gap-2 font-mono text-[11px] text-signal-cyan mb-1 uppercase tracking-wider">
              <Navigation className="w-3.5 h-3.5" />
              <span>TRANSIT_CORRIDOR_MATRIX // BLR_METROPOLITAN</span>
            </div>
            <h2 className="text-xl font-semibold tracking-tight text-white">
              Transit Schedules & Regulated Fares
            </h2>
            <p className="text-xs text-steel-400 mt-1">
              BMTC bus lines, Namma Metro headways, and standard non-surge auto fares.
            </p>
          </div>

          <div className="flex items-center gap-2 font-mono text-xs">
            <span className="text-steel-500 uppercase text-[10px]">CAMPUS_NODE:</span>
            <select
              value={selectedCampus}
              onChange={(e) => setSelectedCampus(e.target.value)}
              className="bg-[#0C0E14] border border-surface-border text-steel-200 text-xs px-3 py-1.5 rounded-sm outline-none focus:border-signal-amber font-mono"
            >
              <option value="all">ALL CAMPUSES (ALL_NODES)</option>
              <option value="IISc">IISc / Central Campus</option>
              <option value="PES">PES University</option>
              <option value="Joseph">St. Joseph&apos;s University</option>
            </select>
          </div>
        </div>

        {/* Emergency SOS & Night Safety Protocol Deck */}
        <div className="mb-6 border border-surface-border bg-[#0C0E14] p-4 rounded-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-4 font-mono">
          <div className="flex items-start gap-3">
            <div className="w-8 h-8 rounded-sm bg-signal-rose/10 border border-signal-rose/30 flex items-center justify-center text-signal-rose shrink-0 mt-0.5">
              <Radio className="w-4 h-4 animate-pulse" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold text-white uppercase tracking-wider">
                  24/7 NIGHT TRANSIT & SAFETY PROTOCOL
                </span>
                <span className="meta-tag text-[9px] text-signal-emerald border-signal-emerald/40 bg-signal-emerald/10">
                  MONITORED
                </span>
              </div>
              <p className="text-[11px] text-steel-400 mt-0.5 font-sans leading-relaxed">
                Direct hotline access to campus security outposts and national emergency dispatch for late commuters.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0 text-xs">
            <a
              href="tel:112"
              className="px-3 py-1.5 bg-signal-rose text-white font-bold flex items-center gap-1.5 hover:bg-rose-600 transition-colors"
            >
              <PhoneCall className="w-3.5 h-3.5" />
              <span>SOS (112)</span>
            </a>
            <a
              href="tel:1091"
              className="px-3 py-1.5 border border-surface-border bg-surface-raised text-steel-200 hover:text-white flex items-center gap-1.5 transition-colors"
            >
              <ShieldCheck className="w-3.5 h-3.5 text-signal-emerald" />
              <span>WOMEN (1091)</span>
            </a>
            <a
              href="tel:+918040129100"
              className="px-3 py-1.5 border border-surface-border text-steel-400 hover:text-steel-200 hidden sm:inline-block transition-colors"
            >
              CAMPUS_BOOTH
            </a>
          </div>
        </div>

        {/* Routes Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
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
                className="terminal-card border border-surface-border bg-surface-raised p-4 rounded-sm flex flex-col justify-between space-y-3"
              >
                <div>
                  <div className="flex items-start justify-between gap-2 mb-2 font-mono">
                    <div className="flex items-center gap-2">
                      <div className="p-1.5 border border-surface-border bg-[#0C0E14] text-signal-cyan">
                        <ModeIcon className="w-4 h-4" />
                      </div>
                      <div>
                        <h4 className="font-semibold text-sm text-white font-sans">{route.title}</h4>
                        <div className="text-[11px] text-steel-400">
                          {route.fromLocality} &rarr; <span className="text-signal-amber">{route.campusName}</span>
                        </div>
                      </div>
                    </div>

                    <span className="meta-tag text-[10px] text-signal-emerald border-signal-emerald/30">
                      SAFETY: {route.safetyScore}/5
                    </span>
                  </div>

                  {/* Metrics Table */}
                  <div className="grid grid-cols-3 border border-surface-border bg-[#0C0E14] text-[11px] font-mono py-1.5 px-3 my-3">
                    <div>
                      <span className="text-[9px] text-steel-500 block uppercase">EST_TIME</span>
                      <span className="text-white font-semibold flex items-center gap-1">
                        <Clock className="w-3 h-3 text-signal-amber" />
                        {route.durationMins} MINS
                      </span>
                    </div>
                    <div className="border-x border-surface-border px-3">
                      <span className="text-[9px] text-steel-500 block uppercase">TARIFF</span>
                      <span className="text-steel-200">{route.costRange}</span>
                    </div>
                    <div className="pl-3">
                      <span className="text-[9px] text-steel-500 block uppercase">CADENCE</span>
                      <span className="text-signal-cyan">{route.frequency}</span>
                    </div>
                  </div>

                  {/* Route Steps */}
                  <div className="space-y-1 font-mono text-[11px] text-steel-400">
                    <span className="text-[10px] uppercase text-steel-500 tracking-wider block">ROUTE_WAYPOINTS:</span>
                    {route.steps.map((st, i) => (
                      <div key={i} className="flex items-start gap-2 text-steel-300">
                        <span className="text-signal-amber font-bold">0{i + 1}.</span>
                        <span className="font-sans text-xs">{st}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="pt-2 border-t border-surface-border flex items-center justify-between font-mono text-[10px] text-steel-500">
                  <span>TIMETABLE: REGULATED BMTC / BMRCL</span>
                  <button
                    type="button"
                    onClick={() => {
                      window.dispatchEvent(
                        new CustomEvent('open-ai-buddy', {
                          detail: { prompt: `Give me night commute safety tips and alternative routes for ${route.title}` },
                        })
                      );
                    }}
                    className="text-signal-amber hover:underline flex items-center gap-1"
                  >
                    <span>ANALYZE ROUTE</span>
                    <ChevronRight className="w-3 h-3" />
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
