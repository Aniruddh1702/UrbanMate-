'use client';

import React, { useState } from 'react';
import { 
  Navigation2, 
  Train, 
  Bus, 
  ShieldAlert, 
  Clock, 
  MapPin, 
  ArrowRight, 
  DollarSign, 
  AlertTriangle, 
  PhoneCall, 
  CheckCircle2, 
  Info,
  Car
} from 'lucide-react';
import { TransportRouteDTO, TransitMode } from '@urbanmate/shared';

interface CampusTransitViewProps {
  collegeName?: string;
  collegeId?: string;
}

export default function CampusTransitView({
  collegeName = 'Christ University Central Campus, SG Palya',
  collegeId,
}: CampusTransitViewProps) {
  const [originLocality, setOriginLocality] = useState('Koramangala 5th Block');

  const transitNodes = [
    {
      id: 'm1',
      type: 'metro',
      name: 'South End Circle & Dairy Circle Metro (Pink/Green Line)',
      line: 'Green & Upcoming Pink Line',
      distance: '1.4 km from Campus Main Gate',
      fare: '₹20 - ₹35',
      time: '6 mins by auto / 15 mins walk',
      firstTrain: '05:00 AM',
      lastTrain: '11:25 PM',
      notes: 'Feeder buses available every 8 minutes directly to Christ University gate.',
    },
    {
      id: 'm2',
      type: 'metro',
      name: 'Silk Board Metro Station (Yellow Line)',
      line: 'Yellow Line Interchange',
      distance: '2.8 km from Campus',
      fare: '₹25',
      time: '12 mins via Tavarekere Main Rd',
      firstTrain: '05:30 AM',
      lastTrain: '11:00 PM',
      notes: 'Ideal for students traveling towards Electronic City or BTM Layout.',
    },
  ];

  const busRoutes = [
    {
      routeNumber: '343 / 343K',
      origin: 'Majestic (KBS)',
      destination: 'Electronic City via Dairy Circle',
      frequency: 'Every 7-10 minutes',
      studentPass: 'Full BMTC Student Pass Accepted',
      fare: '₹15 - ₹25',
      safetyRating: 4.8,
    },
    {
      routeNumber: '365 / 365J',
      origin: 'Shivajinagar Bus Station',
      destination: 'Bannerghatta National Park',
      frequency: 'Every 12 minutes',
      studentPass: 'Full BMTC Student Pass Accepted',
      fare: '₹18 - ₹28',
      safetyRating: 4.6,
    },
    {
      routeNumber: 'KBS-3A / 366',
      origin: 'K.R. Market',
      destination: 'Koramangala / SG Palya',
      frequency: 'Every 15 minutes',
      studentPass: 'Full BMTC Student Pass Accepted',
      fare: '₹12 - ₹20',
      safetyRating: 4.5,
    },
    {
      routeNumber: 'G-4 (Big10)',
      origin: 'Brigade Road Junction',
      destination: 'Bannerghatta Road',
      frequency: 'Every 6 minutes',
      studentPass: 'Accepted (Express Line)',
      fare: '₹22',
      safetyRating: 4.9,
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="editorial-card p-6 bg-white space-y-2">
        <div className="flex items-center gap-2">
          <span className="editorial-badge bg-sage-50 text-sage-700 border border-sage-200">
            <Navigation2 className="w-3.5 h-3.5 text-sage" /> Real-Time Transit Matrix
          </span>
          <span className="text-xs text-ink-400">• Updated for Autumn Semester</span>
        </div>
        <h1 className="font-serif text-2xl md:text-3xl font-bold text-ink">
          Campus Commute & Transit Guide
        </h1>
        <p className="text-xs text-ink-500 max-w-2xl">
          Curated public transit corridors, Namma Metro connections, verified BMTC bus routes, and night travel protocols for students navigating to <span className="font-semibold text-ink">{collegeName}</span>.
        </p>

        {/* Origin Selector */}
        <div className="pt-4 border-t border-sand-200 flex flex-col sm:flex-row sm:items-center gap-3">
          <span className="text-xs font-semibold text-ink">Departing from student cluster:</span>
          <div className="flex flex-wrap items-center gap-2">
            {['Koramangala 5th Block', 'SG Palya Main Road', 'BTM 1st Stage', 'Tavarekere', 'Jayanagar 4th Block'].map((cluster) => (
              <button
                key={cluster}
                onClick={() => setOriginLocality(cluster)}
                className={`px-3 py-1 text-xs rounded-lg border transition-all ${
                  originLocality === cluster
                    ? 'bg-ink text-sand-100 border-ink font-medium shadow-sm'
                    : 'bg-sand-50 border-sand-300 text-ink-600 hover:border-sand-400'
                }`}
              >
                {cluster}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Main Grid: Metro & BMTC */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Namma Metro Corridor */}
        <div className="editorial-card p-6 bg-white space-y-4">
          <div className="flex items-center justify-between border-b border-sand-200 pb-3">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-sage-50 text-sage-700 flex items-center justify-center">
                <Navigation2 className="w-4 h-4 text-sage" />
              </div>
              <div>
                <h2 className="font-serif text-lg font-bold text-ink">Namma Metro Stations</h2>
                <p className="text-[11px] text-ink-500">Closest rapid transit rail connections</p>
              </div>
            </div>
            <span className="text-[10px] font-semibold uppercase px-2 py-0.5 rounded bg-sand-200 text-ink-700">
              Pink & Green Lines
            </span>
          </div>

          <div className="space-y-3">
            {transitNodes.map((node) => (
              <div key={node.id} className="p-4 bg-sand-50 rounded-xl border border-sand-200 space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <h3 className="font-serif font-bold text-sm text-ink">{node.name}</h3>
                  <span className="text-xs font-bold text-terracotta whitespace-nowrap">{node.fare}</span>
                </div>
                <div className="flex items-center gap-3 text-xs text-ink-600">
                  <span className="inline-flex items-center gap-1 font-medium">
                    <MapPin className="w-3.5 h-3.5 text-terracotta" /> {node.distance}
                  </span>
                  <span>•</span>
                  <span>{node.time}</span>
                </div>
                <p className="text-[11px] text-ink-500 bg-white p-2.5 rounded-lg border border-sand-200">
                  {node.notes}
                </p>
                <div className="flex items-center justify-between text-[10px] text-ink-400 pt-1">
                  <span>First: {node.firstTrain}</span>
                  <span>Last: {node.lastTrain}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* BMTC Bus Routes */}
        <div className="editorial-card p-6 bg-white space-y-4">
          <div className="flex items-center justify-between border-b border-sand-200 pb-3">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-700 flex items-center justify-center">
                <Bus className="w-4 h-4 text-blue-600" />
              </div>
              <div>
                <h2 className="font-serif text-lg font-bold text-ink">Verified BMTC Bus Lines</h2>
                <p className="text-[11px] text-ink-500">High-frequency campus commuter lines</p>
              </div>
            </div>
            <span className="text-[10px] font-semibold uppercase px-2 py-0.5 rounded bg-sage-50 text-sage-700 border border-sage-200">
              Pass Eligible
            </span>
          </div>

          <div className="space-y-3">
            {busRoutes.map((bus) => (
              <div key={bus.routeNumber} className="p-3.5 bg-sand-50 rounded-xl border border-sand-200 flex items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 rounded font-mono font-bold text-xs bg-ink text-sand-100">
                      {bus.routeNumber}
                    </span>
                    <span className="text-xs font-semibold text-ink truncate max-w-[200px]">
                      {bus.origin} → {bus.destination}
                    </span>
                  </div>
                  <div className="flex items-center gap-3 text-[11px] text-ink-500">
                    <span className="flex items-center gap-1">
                      <Clock className="w-3 h-3 text-ink-400" /> {bus.frequency}
                    </span>
                    <span>•</span>
                    <span className="text-sage-600 font-medium">{bus.studentPass}</span>
                  </div>
                </div>

                <div className="text-right flex-shrink-0">
                  <span className="font-serif font-bold text-xs text-ink block">{bus.fare}</span>
                  <span className="text-[10px] text-sage-700 bg-sage-50 px-1.5 py-0.5 rounded border border-sage-200">
                    ★ {bus.safetyRating} Safety
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Night Commute Safety Protocol */}
      <div className="editorial-card p-6 bg-sand-50 border border-sand-300 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-sand-200 pb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-terracotta-50 text-terracotta flex items-center justify-center">
              <ShieldAlert className="w-5 h-5 text-terracotta" />
            </div>
            <div>
              <h3 className="font-serif text-lg font-bold text-ink">Night Transit & Safety Protocol</h3>
              <p className="text-xs text-ink-500">24/7 emergency dispatch and campus night patrol corridors.</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <a
              href="tel:112"
              className="flex items-center gap-1.5 px-4 py-2 bg-terracotta text-white rounded-lg text-xs font-semibold hover:bg-terracotta-600 transition-colors shadow-sm"
            >
              <PhoneCall className="w-3.5 h-3.5" />
              <span>Dial 112 (Police SOS)</span>
            </a>
            <a
              href="tel:08022942222"
              className="flex items-center gap-1.5 px-4 py-2 bg-white border border-sand-300 text-ink-700 rounded-lg text-xs font-semibold hover:bg-sand-100 transition-colors"
            >
              <span>Campus Security Gate</span>
            </a>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
          <div className="p-3 bg-white rounded-lg border border-sand-200 space-y-1">
            <span className="font-semibold text-ink block flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-sage" /> Lit Walking Arteries
            </span>
            <p className="text-[11px] text-ink-500 leading-relaxed">
              SG Palya Main Road and Tavarekere 1st Main are patrolled by Karnataka Hoysala police vehicles every 30 minutes from 10:00 PM to 4:00 AM.
            </p>
          </div>

          <div className="p-3 bg-white rounded-lg border border-sand-200 space-y-1">
            <span className="font-semibold text-ink block flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-sage" /> Auto Fare Norms
            </span>
            <p className="text-[11px] text-ink-500 leading-relaxed">
              Night meter surcharge applies from 10:00 PM to 05:00 AM at 1.5x regular meter fare. Pre-fixed prepaid auto stands operate at South End Circle.
            </p>
          </div>

          <div className="p-3 bg-white rounded-lg border border-sand-200 space-y-1">
            <span className="font-semibold text-ink block flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-sage" /> Live Trip Beacon
            </span>
            <p className="text-[11px] text-ink-500 leading-relaxed">
              Use UrbanMate AI Concierge to share your estimated arrival timestamp with your registered room warden or emergency contacts.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
