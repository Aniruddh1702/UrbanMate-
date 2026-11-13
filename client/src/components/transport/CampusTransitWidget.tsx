'use client';

import React, { useState } from 'react';
import { Bus, Navigation, Clock, ShieldCheck, IndianRupee, Footprints, Train, PhoneCall, AlertTriangle, LifeBuoy } from 'lucide-react';

interface TransitOption {
  id: string;
  campusName: string;
  fromLocality: string;
  mode: 'metro' | 'bus' | 'autorickshaw' | 'walking';
  title: string;
  durationMins: number;
  costRange: string;
  frequency: string;
  safetyScore: number; // 1-5
  steps: string[];
}

const SAMPLE_TRANSIT_ROUTES: TransitOption[] = [
  {
    id: 'tr-1',
    campusName: 'Christ University (Central Campus)',
    fromLocality: 'Koramangala 4th Block',
    mode: 'bus',
    title: 'BMTC Feeder 342F / 340',
    durationMins: 15,
    costRange: '₹10 - ₹15 (Pass accepted)',
    frequency: 'Every 8 mins',
    safetyScore: 5,
    steps: [
      'Board at Koramangala BDA Complex',
      'Direct transit via 80ft Road to SG Palya Gate',
      '2-minute walk into Campus Gate 1',
    ],
  },
  {
    id: 'tr-2',
    campusName: 'Christ University (Central Campus)',
    fromLocality: 'BTM Layout 2nd Stage',
    mode: 'autorickshaw',
    title: 'Shared E-Rickshaw / Auto Line',
    durationMins: 10,
    costRange: '₹30 - ₹40 (Standard Shared Rate)',
    frequency: 'Continuous at stand',
    safetyScore: 4,
    steps: [
      'Take shared auto from Udupi Garden signal',
      'Drop right outside Diary Circle underpass',
    ],
  },
  {
    id: 'tr-3',
    campusName: 'PES University (RR Campus)',
    fromLocality: 'Banashankari 3rd Stage',
    mode: 'metro',
    title: 'Namma Metro (Purple Line) to Deepanjali Nagar',
    durationMins: 20,
    costRange: '₹22 with Metro Card',
    frequency: 'Every 5 mins',
    safetyScore: 5,
    steps: [
      'Board Purple Line heading towards Kengeri',
      'De-board at Nayandahalli or Mysore Road Metro Station',
      'E-rickshaw feeder directly to PES North Gate (₹15)',
    ],
  },
  {
    id: 'tr-4',
    campusName: 'St. Joseph\'s University',
    fromLocality: 'Indiranagar',
    mode: 'metro',
    title: 'Namma Metro (Purple Line) to MG Road',
    durationMins: 18,
    costRange: '₹18 with Metro Card',
    frequency: 'Every 4 mins',
    safetyScore: 5,
    steps: [
      'Board at Indiranagar Metro Station',
      'De-board at Trinity / MG Road Station',
      '600m brisk walk along Langford Road',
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
    <section id="transit" className="py-14 bg-[#FBF9F5] scroll-mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#0D4744]/10 text-[#0D4744] text-xs font-semibold mb-2">
              <Navigation className="w-3.5 h-3.5" />
              Smart Campus Commute Guide
            </div>
            <h2 className="text-3xl font-extrabold text-[#1A1A1A] tracking-tight">
              Transit Guidance & Fair Auto Fares
            </h2>
            <p className="text-stone-600 text-sm mt-1">
              Know exact bus numbers, metro interchanges, and standard auto rates before you step out.
            </p>
          </div>

          {/* Quick campus selector */}
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-stone-500">Filter Campus:</span>
            <select
              value={selectedCampus}
              onChange={(e) => setSelectedCampus(e.target.value)}
              className="text-xs font-semibold py-2 px-3 bg-white border border-[#E9E3D5] rounded-xl outline-none focus:border-[#0D4744]"
            >
              <option value="all">All Campuses</option>
              <option value="Christ">Christ University</option>
              <option value="PES">PES University</option>
              <option value="Joseph">St. Joseph&apos;s University</option>
            </select>
          </div>
        </div>

        {/* Campus Night Safety & SOS Dispatch Deck */}
        <div className="mb-8 p-5 sm:p-6 rounded-2xl bg-gradient-to-r from-emerald-950 via-[#0D4744] to-[#135E5B] text-white shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="max-w-xl">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white/10 text-emerald-300 text-[11px] font-bold mb-2">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
              <span>24/7 Verified Campus Safety Net</span>
            </div>
            <h3 className="text-lg font-extrabold tracking-tight mb-1">
              Late Night Commute & Emergency SOS
            </h3>
            <p className="text-xs text-[#A3D9D5] leading-relaxed">
              Main gates have round-the-clock security wardens. If you ever feel unsafe commuting after 10 PM, access our direct campus hotlines and police assistance points.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <a
              href="tel:112"
              className="px-3.5 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-extrabold text-xs flex items-center gap-1.5 shadow-sm transition-colors"
            >
              <PhoneCall className="w-3.5 h-3.5" />
              <span>National SOS (112)</span>
            </a>
            <a
              href="tel:1091"
              className="px-3.5 py-2 rounded-xl bg-white text-[#0D4744] hover:bg-stone-100 font-extrabold text-xs flex items-center gap-1.5 shadow-sm transition-colors"
            >
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
              <span>Women Helpline (1091)</span>
            </a>
            <a
              href="tel:+918040129100"
              className="px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white font-bold text-xs flex items-center gap-1.5 border border-white/20 transition-colors"
            >
              <span>Campus Security Booth</span>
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
                className="bg-white border border-[#E9E3D5] rounded-2xl p-6 shadow-sm hover:border-[#0D4744] hover:shadow-md transition-all duration-200"
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className="p-3 bg-[#0D4744]/10 text-[#0D4744] rounded-xl">
                      <ModeIcon className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="font-extrabold text-base text-[#1A1A1A]">{route.title}</h4>
                      <p className="text-xs text-stone-500 font-medium">
                        {route.fromLocality} &rarr; <span className="text-[#0D4744] font-semibold">{route.campusName}</span>
                      </p>
                    </div>
                  </div>

                  <span className="flex items-center gap-1 text-[11px] font-bold text-emerald-800 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200">
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                    Safety: {route.safetyScore}/5
                  </span>
                </div>

                {/* Commute metrics pills */}
                <div className="grid grid-cols-3 gap-2 p-3 bg-[#FBF9F5] rounded-xl border border-[#E9E3D5] mb-4 text-center">
                  <div>
                    <span className="block text-[10px] text-stone-500 uppercase font-medium">Est. Time</span>
                    <span className="text-xs font-bold text-[#1A1A1A] flex items-center justify-center gap-1 mt-0.5">
                      <Clock className="w-3 h-3 text-[#E06D3B]" />
                      {route.durationMins} mins
                    </span>
                  </div>
                  <div className="border-x border-[#E9E3D5]">
                    <span className="block text-[10px] text-stone-500 uppercase font-medium">Fair Cost</span>
                    <span className="text-xs font-bold text-[#1A1A1A] mt-0.5 block">
                      {route.costRange}
                    </span>
                  </div>
                  <div>
                    <span className="block text-[10px] text-stone-500 uppercase font-medium">Frequency</span>
                    <span className="text-xs font-bold text-[#0D4744] mt-0.5 block">
                      {route.frequency}
                    </span>
                  </div>
                </div>

                {/* Step-by-Step Directions */}
                <div className="space-y-2 mb-4">
                  <span className="text-[11px] font-bold text-stone-700 uppercase tracking-wider block">
                    Transit Steps:
                  </span>
                  <ol className="list-decimal list-inside space-y-1 text-xs text-stone-600">
                    {route.steps.map((st, i) => (
                      <li key={i} className="leading-relaxed">
                        {st}
                      </li>
                    ))}
                  </ol>
                </div>

                {/* Footer with distinction & Action */}
                <div className="pt-3 border-t border-[#E8E4DC] flex items-center justify-between text-[11px]">
                  <span className="text-stone-400 font-medium">
                    ⓘ Timetable Estimates • Verified by Students
                  </span>
                  <button
                    onClick={() => {
                      window.dispatchEvent(
                        new CustomEvent('open-ai-buddy', {
                          detail: { prompt: `How do I travel via ${route.title} to ${route.campusName} late at night?` },
                        })
                      );
                    }}
                    className="font-bold text-[#0D4744] hover:underline"
                  >
                    Ask Buddy for Night Safety Tips &rarr;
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

