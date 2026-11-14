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
  CheckCircle2 
} from 'lucide-react';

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
      name: 'South End Circle & Dairy Circle Metro (Pink/Green Line)',
      line: 'Green & Upcoming Pink Line',
      distance: '1.4 km from Campus Gate',
      fare: '₹20 - ₹35',
      time: '6 mins auto / 15 mins walk',
      firstTrain: '05:00 AM',
      lastTrain: '11:25 PM',
      notes: 'Direct feeder buses available every 8 minutes to campus gate.',
    },
    {
      id: 'm2',
      name: 'Silk Board Metro Station (Yellow Line)',
      line: 'Yellow Line Interchange',
      distance: '2.8 km from Campus',
      fare: '₹25',
      time: '12 mins via Tavarekere Main Rd',
      firstTrain: '05:30 AM',
      lastTrain: '11:00 PM',
      notes: 'Direct transit towards Electronic City and BTM Layout.',
    },
  ];

  const busRoutes = [
    {
      routeNumber: '343 / 343K',
      origin: 'Majestic (KBS)',
      destination: 'Electronic City via Dairy Circle',
      frequency: 'Every 7-10 minutes',
      studentPass: 'Full BMTC Pass Accepted',
      fare: '₹15 - ₹25',
      safetyRating: 4.8,
    },
    {
      routeNumber: '365 / 365J',
      origin: 'Shivajinagar Bus Station',
      destination: 'Bannerghatta National Park',
      frequency: 'Every 12 minutes',
      studentPass: 'Full BMTC Pass Accepted',
      fare: '₹18 - ₹28',
      safetyRating: 4.6,
    },
    {
      routeNumber: 'KBS-3A / 366',
      origin: 'K.R. Market',
      destination: 'Koramangala / SG Palya',
      frequency: 'Every 15 minutes',
      studentPass: 'Full BMTC Pass Accepted',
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
      <div className="serko-surface p-6 sm:p-8 bg-white space-y-3">
        <div className="flex items-center gap-2">
          <span className="serko-pill bg-skyBrand-100 text-skyBrand-700 font-bold border border-skyBrand-200">
            <Navigation2 className="w-3.5 h-3.5 text-skyBrand-500" /> Transit Guide
          </span>
          <span className="text-xs text-navyText-400 font-medium">• Verified Commute Corridors</span>
        </div>
        <h1 className="font-heading text-2xl sm:text-3xl font-extrabold text-navyText">
          Campus Commute & Transit Guide
        </h1>
        <p className="text-xs sm:text-sm text-navyText-500 max-w-2xl font-medium">
          Verified Namma Metro stations, BMTC bus routes, and night travel safety protocols for students traveling to <span className="font-bold text-navyText">{collegeName}</span>.
        </p>

        {/* Origin Selector */}
        <div className="pt-4 border-t border-skyBrand-100 flex flex-col sm:flex-row sm:items-center gap-3">
          <span className="text-xs font-bold text-navyText">Departing from student cluster:</span>
          <div className="flex flex-wrap items-center gap-2">
            {['Koramangala 5th Block', 'SG Palya Main Road', 'BTM 1st Stage', 'Tavarekere', 'Jayanagar 4th Block'].map((cluster) => (
              <button
                key={cluster}
                onClick={() => setOriginLocality(cluster)}
                className={`px-3.5 py-1.5 text-xs rounded-2xl border font-bold transition-all ${
                  originLocality === cluster
                    ? 'bg-skyBrand-500 text-white border-skyBrand-500 shadow-sm'
                    : 'bg-skyBrand-50/60 border-skyBrand-100 text-navyText-600 hover:border-skyBrand-300'
                }`}
              >
                {cluster}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Grid: Metro & BMTC */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Namma Metro Corridor */}
        <div className="serko-surface p-6 sm:p-8 bg-white space-y-4">
          <div className="flex items-center justify-between border-b border-skyBrand-100 pb-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-skyBrand-50 text-skyBrand-500 flex items-center justify-center font-bold">
                <Train className="w-5 h-5" />
              </div>
              <div>
                <h2 className="font-heading text-lg font-extrabold text-navyText">Namma Metro Stations</h2>
                <p className="text-xs text-navyText-500 font-medium">Rapid rail connections</p>
              </div>
            </div>
            <span className="text-[10px] font-bold uppercase px-2.5 py-1 rounded-full bg-skyBrand-100 text-skyBrand-700">
              Pink & Green
            </span>
          </div>

          <div className="space-y-3">
            {transitNodes.map((node) => (
              <div key={node.id} className="p-4 bg-skyBrand-50/50 rounded-2xl border border-skyBrand-100 space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <h3 className="font-heading font-bold text-sm text-navyText">{node.name}</h3>
                  <span className="text-xs font-bold text-skyBrand-600 whitespace-nowrap">{node.fare}</span>
                </div>
                <div className="flex items-center gap-3 text-xs text-navyText-600 font-medium">
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-skyBrand-500" /> {node.distance}
                  </span>
                  <span>•</span>
                  <span>{node.time}</span>
                </div>
                <p className="text-[11px] text-navyText-500 bg-white p-2.5 rounded-xl border border-skyBrand-100 font-medium">
                  {node.notes}
                </p>
                <div className="flex items-center justify-between text-[10px] text-navyText-400 font-semibold pt-1">
                  <span>First: {node.firstTrain}</span>
                  <span>Last: {node.lastTrain}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* BMTC Bus Routes */}
        <div className="serko-surface p-6 sm:p-8 bg-white space-y-4">
          <div className="flex items-center justify-between border-b border-skyBrand-100 pb-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-skyBrand-50 text-skyBrand-500 flex items-center justify-center font-bold">
                <Bus className="w-5 h-5" />
              </div>
              <div>
                <h2 className="font-heading text-lg font-extrabold text-navyText">BMTC Bus Lines</h2>
                <p className="text-xs text-navyText-500 font-medium">High-frequency campus routes</p>
              </div>
            </div>
            <span className="text-[10px] font-bold uppercase px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
              Pass Eligible
            </span>
          </div>

          <div className="space-y-3">
            {busRoutes.map((bus) => (
              <div key={bus.routeNumber} className="p-3.5 bg-skyBrand-50/50 rounded-2xl border border-skyBrand-100 flex items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="px-2.5 py-0.5 rounded-lg font-mono font-bold text-xs bg-skyBrand-500 text-white">
                      {bus.routeNumber}
                    </span>
                    <span className="text-xs font-bold text-navyText truncate max-w-[200px]">
                      {bus.origin} → {bus.destination}
                    </span>
                  </div>
                  <div className="flex items-center gap-3 text-[11px] text-navyText-500 font-medium">
                    <span className="flex items-center gap-1">
                      <Clock className="w-3 h-3 text-skyBrand-400" /> {bus.frequency}
                    </span>
                    <span>•</span>
                    <span className="text-emerald-600 font-semibold">{bus.studentPass}</span>
                  </div>
                </div>

                <div className="text-right flex-shrink-0">
                  <span className="font-heading font-extrabold text-xs text-navyText block">{bus.fare}</span>
                  <span className="text-[10px] text-emerald-700 font-bold bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                    ★ {bus.safetyRating}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Night Commute Safety Protocol */}
      <div className="serko-surface p-6 sm:p-8 bg-skyBrand-50/40 border border-skyBrand-100 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-skyBrand-100 pb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-roseBrand-50 text-roseBrand-500 flex items-center justify-center font-bold">
              <ShieldAlert className="w-5 h-5 text-roseBrand-500" />
            </div>
            <div>
              <h3 className="font-heading text-lg font-extrabold text-navyText">Night Commute & SOS Safety Protocol</h3>
              <p className="text-xs text-navyText-500 font-medium">24/7 emergency dispatch and campus night patrol assistance.</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <a
              href="tel:112"
              className="flex items-center gap-2 px-4 py-2.5 bg-roseBrand-500 text-white rounded-2xl text-xs font-bold hover:bg-roseBrand-600 transition-colors shadow-sm"
            >
              <PhoneCall className="w-3.5 h-3.5" />
              <span>Dial 112 (SOS)</span>
            </a>
            <a
              href="tel:08022942222"
              className="flex items-center gap-2 px-4 py-2.5 bg-white border border-skyBrand-200 text-navyText-700 rounded-2xl text-xs font-bold hover:bg-skyBrand-50 transition-colors shadow-sm"
            >
              <span>Campus Security Gate</span>
            </a>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
          <div className="p-4 bg-white rounded-2xl border border-skyBrand-100 space-y-1 shadow-sm">
            <span className="font-bold text-navyText block flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" /> Lit Walking Arteries
            </span>
            <p className="text-[11px] text-navyText-500 leading-relaxed font-medium">
              SG Palya Main Road is patrolled by Karnataka Hoysala police vehicles every 30 minutes from 10:00 PM to 4:00 AM.
            </p>
          </div>

          <div className="p-4 bg-white rounded-2xl border border-skyBrand-100 space-y-1 shadow-sm">
            <span className="font-bold text-navyText block flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" /> Night Meter Norms
            </span>
            <p className="text-[11px] text-navyText-500 leading-relaxed font-medium">
              Night meter surcharge applies from 10:00 PM to 05:00 AM at 1.5x regular meter fare. Prepaid auto stands operate at South End Circle.
            </p>
          </div>

          <div className="p-4 bg-white rounded-2xl border border-skyBrand-100 space-y-1 shadow-sm">
            <span className="font-bold text-navyText block flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" /> Live Trip Beacon
            </span>
            <p className="text-[11px] text-navyText-500 leading-relaxed font-medium">
              Use UrbanMate AI Concierge to share your estimated arrival timestamp with your registered room warden or emergency contacts.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
