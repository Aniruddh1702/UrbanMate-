'use client';

import React, { useState } from 'react';
import { 
  Navigation2, 
  Train, 
  Bus, 
  ShieldAlert, 
  Clock, 
  MapPin, 
  PhoneCall, 
  CheckCircle2,
  AlertTriangle,
  BadgePercent,
  Compass,
  ArrowRight
} from 'lucide-react';

interface CampusTransitViewProps {
  collegeName?: string;
  collegeId?: string;
}

export default function CampusTransitView({
  collegeName = 'Christ University Central Campus, SG Palya',
  collegeId,
}: CampusTransitViewProps) {
  const [originStation, setOriginStation] = useState('Majestic (KBS)');
  const [distanceKm, setDistanceKm] = useState(8.5);

  const transitNodes = [
    {
      id: 'm1',
      name: 'Dairy Circle & South End Circle Metro',
      line: 'Green & Upcoming Pink Line Corridor',
      distance: '1.2 km from Campus Gate 2',
      fare: '₹20 - ₹30',
      time: '5 mins feeder auto / 14 mins walk',
      firstTrain: '05:00 AM',
      lastTrain: '11:30 PM',
      notes: 'Direct electric feeder buses available every 7 minutes to campus gate.',
      status: 'High Frequency',
    },
    {
      id: 'm2',
      name: 'Silk Board Metro Interchange Station',
      line: 'Yellow & Blue Line (Electronic City & ORR)',
      distance: '2.6 km from Tavarekere Hub',
      fare: '₹25',
      time: '10 mins via Tavarekere Main Road',
      firstTrain: '05:30 AM',
      lastTrain: '11:00 PM',
      notes: 'Direct transit gateway for tech internships and Electronic City.',
      status: 'Active',
    },
    {
      id: 'm3',
      name: 'Lalbagh Metro Station',
      line: 'Green Line Direct Route',
      distance: '3.1 km from Gate 1',
      fare: '₹30',
      time: '12 mins via Hosur Road',
      firstTrain: '05:00 AM',
      lastTrain: '11:35 PM',
      notes: 'Express corridor to MG Road, Indiranagar and Majestic.',
      status: 'Active',
    },
  ];

  const busRoutes = [
    {
      routeNumber: '343 / 343K',
      origin: 'Majestic (Kempegowda Bus Station)',
      destination: 'Electronic City via SG Palya Gate 1',
      frequency: 'Every 8 minutes',
      studentPass: 'Full BMTC Student Pass Accepted',
      fare: '₹15 - ₹25',
      safetyRating: 4.9,
    },
    {
      routeNumber: '365 / 365J',
      origin: 'Shivajinagar Bus Station',
      destination: 'Bannerghatta Road via Dairy Circle',
      frequency: 'Every 10 minutes',
      studentPass: 'Full BMTC Student Pass Accepted',
      fare: '₹18 - ₹28',
      safetyRating: 4.7,
    },
    {
      routeNumber: 'G-3',
      origin: 'Brigade Road / MG Road',
      destination: 'St. John’s Hospital & SG Palya',
      frequency: 'Every 15 minutes',
      studentPass: 'BMTC Pass Accepted',
      fare: '₹20',
      safetyRating: 4.8,
    },
  ];

  // Standard Bangalore Auto-rickshaw meter fare formula: ₹30 for first 1.8km, then ₹15/km
  const calculateStandardAutoFare = (km: number) => {
    if (km <= 1.8) return 30;
    return Math.round(30 + (km - 1.8) * 15);
  };

  const estimatedAutoFare = calculateStandardAutoFare(distanceKm);

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="bg-white rounded-2xl border border-skyBrand-100 shadow-sm p-5 sm:p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-skyBrand-500 to-emerald-500 text-white flex items-center justify-center font-bold shadow-xs">
              <Navigation2 className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-heading text-xl font-bold text-navyText">
                Campus Commute & Safe Corridor Radar
              </h2>
              <p className="text-xs text-navyText-400 font-medium">
                Live Namma Metro feeders, BMTC student pass timetables, and illuminated night-safety corridors
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 px-3 py-1.5 bg-emerald-50 text-emerald-700 rounded-full border border-emerald-100 text-xs font-bold w-fit">
            <ShieldAlert className="w-3.5 h-3.5 text-emerald-500" />
            <span>Night Safety Corridor Active</span>
          </div>
        </div>
      </div>

      {/* 2-Column Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Metro & Bus Transit (7 cols) */}
        <div className="lg:col-span-7 space-y-6">
          {/* Namma Metro Feeders */}
          <div className="bg-white rounded-2xl border border-skyBrand-100 shadow-sm p-5 sm:p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-skyBrand-50 pb-3">
              <div className="flex items-center gap-2">
                <Train className="w-4 h-4 text-emerald-500" />
                <h3 className="font-heading font-bold text-sm text-navyText">
                  Namma Metro Feeder Terminals
                </h3>
              </div>
              <span className="text-[10px] text-navyText-400 font-bold uppercase">Rapid Transit</span>
            </div>

            <div className="space-y-3">
              {transitNodes.map((node) => (
                <div
                  key={node.id}
                  className="p-4 bg-skyBrand-50/40 rounded-xl border border-skyBrand-100/70 space-y-2 hover:border-skyBrand-300 transition-colors"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h4 className="font-heading font-bold text-sm text-navyText">
                        {node.name}
                      </h4>
                      <p className="text-xs text-skyBrand-700 font-semibold">{node.line}</p>
                    </div>
                    <span className="px-2 py-0.5 rounded-full text-[9px] font-extrabold bg-emerald-100 text-emerald-700">
                      {node.status}
                    </span>
                  </div>

                  <div className="grid grid-cols-3 gap-2 text-[11px] text-navyText-600 font-medium pt-1">
                    <div>
                      <span className="text-navyText-400 block text-[10px]">Distance</span>
                      <strong className="text-navyText font-bold">{node.distance}</strong>
                    </div>
                    <div>
                      <span className="text-navyText-400 block text-[10px]">Travel Time</span>
                      <strong className="text-navyText font-bold">{node.time}</strong>
                    </div>
                    <div>
                      <span className="text-navyText-400 block text-[10px]">Metro Hours</span>
                      <strong className="text-navyText font-bold">{node.firstTrain} - {node.lastTrain}</strong>
                    </div>
                  </div>

                  <p className="text-xs text-navyText-500 font-medium bg-white/80 p-2 rounded-lg border border-skyBrand-100/60">
                    💡 {node.notes}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* BMTC Student Bus Routes */}
          <div className="bg-white rounded-2xl border border-skyBrand-100 shadow-sm p-5 sm:p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-skyBrand-50 pb-3">
              <div className="flex items-center gap-2">
                <Bus className="w-4 h-4 text-skyBrand-500" />
                <h3 className="font-heading font-bold text-sm text-navyText">
                  BMTC Student Pass Feeder Bus Lines
                </h3>
              </div>
              <span className="text-[10px] text-emerald-600 font-bold">100% Pass Eligible</span>
            </div>

            <div className="space-y-3">
              {busRoutes.map((route, i) => (
                <div
                  key={i}
                  className="p-3.5 bg-white rounded-xl border border-skyBrand-100/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-xs"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="px-2.5 py-0.5 rounded-md text-xs font-heading font-extrabold bg-skyBrand-500 text-white">
                        Route {route.routeNumber}
                      </span>
                      <span className="text-xs text-navyText font-bold">
                        {route.origin} → {route.destination}
                      </span>
                    </div>
                    <p className="text-xs text-navyText-400 font-medium">
                      Frequency: <strong className="text-navyText font-semibold">{route.frequency}</strong> • Fare: {route.fare}
                    </p>
                  </div>

                  <div className="text-left sm:text-right shrink-0">
                    <span className="inline-block px-2 py-0.5 rounded text-[9px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                      {route.studentPass}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column: Auto Meter Fare Guide & Night Safety (5 cols) */}
        <div className="lg:col-span-5 space-y-6">
          {/* Auto Rickshaw Anti-Surge Meter Gauge */}
          <div className="bg-white rounded-2xl border border-skyBrand-100 shadow-sm p-5 sm:p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-skyBrand-50 pb-3">
              <span className="font-heading font-bold text-sm text-navyText">
                Bengaluru Official Auto Meter Gauge
              </span>
              <span className="text-[10px] text-skyBrand-600 font-bold">Anti-Surge Guide</span>
            </div>

            <div className="space-y-3">
              <p className="text-xs text-navyText-500 font-medium leading-relaxed">
                Know the government meter fare before boarding to avoid inflated rates outside campus gates.
              </p>

              <div>
                <label className="text-xs font-bold text-navyText mb-1 block">Quick Travel From:</label>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <button
                    type="button"
                    onClick={() => {
                      setOriginStation('Majestic (KBS)');
                      setDistanceKm(8.5);
                    }}
                    className={`p-2 rounded-xl border text-left transition-all ${
                      originStation === 'Majestic (KBS)'
                        ? 'border-skyBrand-500 bg-skyBrand-50 text-navyText font-bold shadow-xs'
                        : 'border-skyBrand-100 text-navyText-600'
                    }`}
                  >
                    Majestic Station (8.5 km)
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setOriginStation('Bangalore Cantt');
                      setDistanceKm(9.2);
                    }}
                    className={`p-2 rounded-xl border text-left transition-all ${
                      originStation === 'Bangalore Cantt'
                        ? 'border-skyBrand-500 bg-skyBrand-50 text-navyText font-bold shadow-xs'
                        : 'border-skyBrand-100 text-navyText-600'
                    }`}
                  >
                    Bangalore Cantt (9.2 km)
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setOriginStation('Koramangala Sony Signal');
                      setDistanceKm(2.4);
                    }}
                    className={`p-2 rounded-xl border text-left transition-all ${
                      originStation === 'Koramangala Sony Signal'
                        ? 'border-skyBrand-500 bg-skyBrand-50 text-navyText font-bold shadow-xs'
                        : 'border-skyBrand-100 text-navyText-600'
                    }`}
                  >
                    Koramangala (2.4 km)
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setOriginStation('Kempegowda Airport');
                      setDistanceKm(42);
                    }}
                    className={`p-2 rounded-xl border text-left transition-all ${
                      originStation === 'Kempegowda Airport'
                        ? 'border-skyBrand-500 bg-skyBrand-50 text-navyText font-bold shadow-xs'
                        : 'border-skyBrand-100 text-navyText-600'
                    }`}
                  >
                    Airport (KIA Bus Vayu)
                  </button>
                </div>
              </div>

              {/* Fare result */}
              <div className="p-4 bg-skyBrand-50/60 rounded-xl border border-skyBrand-100 text-center space-y-1">
                <span className="text-[10px] text-navyText-400 font-bold uppercase tracking-wider">
                  Official Meter Standard Fare
                </span>
                <div className="font-heading text-2xl font-extrabold text-navyText">
                  ₹{estimatedAutoFare} - ₹{estimatedAutoFare + 20}
                </div>
                <p className="text-[10px] text-navyText-500 font-medium">
                  Formula: Base ₹30 (first 1.8km) + ₹15/km thereafter. Night tariff +50% after 10:00 PM.
                </p>
              </div>
            </div>
          </div>

          {/* Night Safety & Security Corridor */}
          <div className="bg-gradient-to-br from-white via-skyBrand-50/40 to-white rounded-2xl border border-skyBrand-100 shadow-sm p-5 sm:p-6 space-y-4">
            <div className="flex items-center gap-2 border-b border-skyBrand-100 pb-3">
              <ShieldAlert className="w-4 h-4 text-emerald-600" />
              <h3 className="font-heading font-bold text-sm text-navyText">
                Campus Night Safety & SOS Hotline
              </h3>
            </div>

            <div className="space-y-3 text-xs">
              <div className="p-3 bg-white rounded-xl border border-skyBrand-100 space-y-1">
                <span className="font-bold text-navyText block flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                  Illuminated Student Walking Corridor
                </span>
                <p className="text-navyText-500 font-medium text-[11px] leading-relaxed">
                  The primary walking path from SG Palya Back Gate through Tavarekere 1st Main is continuously patrolled by campus security wardens until 11:30 PM.
                </p>
              </div>

              <div className="space-y-2 pt-1">
                <div className="flex items-center justify-between p-2.5 bg-skyBrand-50/50 rounded-lg border border-skyBrand-100 text-[11px]">
                  <span className="font-bold text-navyText">Christ Security Gate 1 & 2:</span>
                  <a href="tel:+918040129100" className="text-skyBrand-600 font-extrabold hover:underline">
                    080-4012-9100
                  </a>
                </div>

                <div className="flex items-center justify-between p-2.5 bg-skyBrand-50/50 rounded-lg border border-skyBrand-100 text-[11px]">
                  <span className="font-bold text-navyText">Bengaluru City Police SOS:</span>
                  <a href="tel:112" className="text-roseBrand-600 font-extrabold hover:underline">
                    Dial 112 (Instant Response)
                  </a>
                </div>

                <div className="flex items-center justify-between p-2.5 bg-skyBrand-50/50 rounded-lg border border-skyBrand-100 text-[11px]">
                  <span className="font-bold text-navyText">Women Student Helpline:</span>
                  <a href="tel:1091" className="text-roseBrand-600 font-extrabold hover:underline">
                    Dial 1091
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
