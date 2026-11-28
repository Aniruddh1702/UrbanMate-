'use client';

import React, { useState, useMemo } from 'react';
import { 
  Navigation2, 
  Train, 
  Bus, 
  ShieldAlert, 
  Clock, 
  MapPin, 
  CheckCircle2,
  ArrowRight,
  Search,
  Bike,
  Car,
  TrendingDown,
  Zap,
  ArrowUpDown,
  Sparkles,
  PhoneCall,
  Check,
  ChevronRight,
  RotateCcw
} from 'lucide-react';

interface CampusTransitViewProps {
  collegeName?: string;
  collegeId?: string;
}

interface DestinationSpot {
  id: string;
  name: string;
  locality: string;
  distanceKm: number;
  popularTag: string;
}

const POPULAR_DESTINATIONS: DestinationSpot[] = [
  {
    id: 'koramangala',
    name: 'Koramangala 5th Block',
    locality: 'Sony Signal & Food Street',
    distanceKm: 2.4,
    popularTag: 'Student Hangout',
  },
  {
    id: 'mg_road',
    name: 'MG Road & Church Street',
    locality: 'Central Metro Corridor',
    distanceKm: 6.0,
    popularTag: 'City Center',
  },
  {
    id: 'indiranagar',
    name: 'Indiranagar 100 Feet Road',
    locality: 'Metro & Tech Hubs',
    distanceKm: 7.2,
    popularTag: 'Cafes & Co-working',
  },
  {
    id: 'majestic',
    name: 'Majestic Railway Station & KBS',
    locality: 'Kempegowda Bus Terminal',
    distanceKm: 8.5,
    popularTag: 'Intercity Hub',
  },
  {
    id: 'jayanagar',
    name: 'Jayanagar 4th Block',
    locality: 'Shopping Complex & Libraries',
    distanceKm: 4.1,
    popularTag: 'Study & Retail',
  },
  {
    id: 'hsr',
    name: 'HSR Layout Sector 1',
    locality: 'Outer Ring Road Connect',
    distanceKm: 5.8,
    popularTag: 'Internships',
  },
  {
    id: 'ecity',
    name: 'Electronic City Phase 1',
    locality: 'Toll Elevated Corridor',
    distanceKm: 14.2,
    popularTag: 'Tech Park',
  },
  {
    id: 'airport',
    name: 'Kempegowda Airport (BLR)',
    locality: 'Vayu Vajra Bus Stop Gate 1',
    distanceKm: 41.5,
    popularTag: 'Airport Express',
  },
];

type TransportCategory = 'all' | 'public' | 'local' | 'rapido' | 'ola';
type SortBy = 'price_asc' | 'time_asc';

export default function CampusTransitView({
  collegeName = 'Christ University Central Campus, SG Palya',
}: CampusTransitViewProps) {
  // 1. Location state
  const [pickupLocation, setPickupLocation] = useState(collegeName);
  const [destinationInput, setDestinationInput] = useState('');
  const [selectedDestination, setSelectedDestination] = useState<DestinationSpot | null>(null);
  const [customDistanceKm, setCustomDistanceKm] = useState<number>(0);
  const [hasQueried, setHasQueried] = useState<boolean>(false);

  // Filters & Sorting
  const [selectedCategory, setSelectedCategory] = useState<TransportCategory>('all');
  const [sortBy, setSortBy] = useState<SortBy>('price_asc');

  // Handle picking a destination spot
  const handleSelectPopularSpot = (spot: DestinationSpot) => {
    setSelectedDestination(spot);
    setDestinationInput(spot.name);
    setCustomDistanceKm(spot.distanceKm);
    setHasQueried(true);
  };

  // Handle custom destination search
  const handleSearchSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!destinationInput.trim()) return;

    // Check if matches known spot
    const matched = POPULAR_DESTINATIONS.find(
      (d) => d.name.toLowerCase().includes(destinationInput.toLowerCase()) ||
             d.locality.toLowerCase().includes(destinationInput.toLowerCase())
    );

    if (matched) {
      setSelectedDestination(matched);
      setCustomDistanceKm(matched.distanceKm);
    } else {
      setSelectedDestination({
        id: 'custom',
        name: destinationInput.trim(),
        locality: 'Bengaluru Urban',
        distanceKm: 6.5, // Standard estimated urban commute
        popularTag: 'Custom Route',
      });
      setCustomDistanceKm(6.5);
    }
    setHasQueried(true);
  };

  const handleReset = () => {
    setDestinationInput('');
    setSelectedDestination(null);
    setCustomDistanceKm(0);
    setHasQueried(false);
  };

  // Active distance
  const activeDistance = customDistanceKm > 0 ? customDistanceKm : (selectedDestination?.distanceKm || 0);

  // Generate All Transport Modes based on distance
  const transportOptions = useMemo(() => {
    if (!activeDistance || activeDistance <= 0) return [];

    const d = activeDistance;

    // 1. BMTC Bus (Public)
    const bmtcFareMin = Math.min(15 + Math.floor(d * 1.5), 35);
    const bmtcFareMax = bmtcFareMin + 5;
    const bmtcTime = Math.max(18, Math.round(d * 3.8 + 10));

    // 2. Namma Metro Feeder + Train (Public)
    const metroFareMin = Math.min(20 + Math.floor(d * 2.2), 55);
    const metroFareMax = metroFareMin + 5;
    const metroTime = Math.max(14, Math.round(d * 2.2 + 8));

    // 3. Local Meter Auto (Govt standard: ₹30 for 1.8km, then ₹15/km)
    const meterFare = d <= 1.8 ? 30 : Math.round(30 + (d - 1.8) * 15);
    const meterTime = Math.max(10, Math.round(d * 3.0));

    // 4. Rapido Bike Taxi
    const rapidoBikeFare = Math.max(29, Math.round(25 + d * 9.5));
    const rapidoBikeTime = Math.max(8, Math.round(d * 2.4));

    // 5. Rapido Auto
    const rapidoAutoFare = Math.round(meterFare * 1.08 + 4);
    const rapidoAutoTime = Math.max(10, Math.round(d * 3.0));

    // 6. Ola Auto
    const olaAutoFare = Math.round(meterFare * 1.15 + 8);
    const olaAutoTime = Math.max(10, Math.round(d * 3.0));

    // 7. Ola Mini Cab
    const olaCabFare = Math.round(110 + d * 18);
    const olaCabTime = Math.max(14, Math.round(d * 3.5));

    return [
      {
        id: 'bmtc_bus',
        name: 'BMTC Student Bus',
        category: 'public' as const,
        provider: 'BMTC Public Transit',
        type: 'Public Transport',
        icon: Bus,
        fareDisplay: `₹${bmtcFareMin} - ₹${bmtcFareMax}`,
        minPrice: bmtcFareMin,
        studentPassNote: '100% Free with BMTC Student Bus Pass',
        estimatedTimeMinutes: bmtcTime,
        frequency: 'Every 6-8 mins',
        badge: 'Cheapest Public',
        badgeColor: 'bg-emerald-100 text-emerald-800 border-emerald-200',
        highlights: 'Frequent electric green buses from SG Palya Gate 1. Route 343 / 365 / G-3.',
        safetyScore: '4.9/5 Safety Record',
      },
      {
        id: 'namma_metro',
        name: 'Namma Metro Feeder',
        category: 'public' as const,
        provider: 'BMRCL Rapid Rail',
        type: 'Public Transport',
        icon: Train,
        fareDisplay: `₹${metroFareMin} - ₹${metroFareMax}`,
        minPrice: metroFareMin,
        studentPassNote: 'Smartcard / QR 5% Student Discount',
        estimatedTimeMinutes: metroTime,
        frequency: 'Every 5 mins',
        badge: 'Traffic-Free Express',
        badgeColor: 'bg-teal-100 text-teal-800 border-teal-200',
        highlights: 'Dairy Circle & South End feeder shuttle. Bypasses peak traffic choke points completely.',
        safetyScore: '5.0/5 High Surveillance',
      },
      {
        id: 'rapido_bike',
        name: 'Rapido Bike Taxi',
        category: 'rapido' as const,
        provider: 'Rapido Campus Pilot',
        type: 'Rapido',
        icon: Bike,
        fareDisplay: `₹${rapidoBikeFare}`,
        minPrice: rapidoBikeFare,
        studentPassNote: 'Fastest single-rider commute in Bangalore',
        estimatedTimeMinutes: rapidoBikeTime,
        frequency: 'Pickup in 2-4 mins',
        badge: 'Fastest Doorstep',
        badgeColor: 'bg-amber-100 text-amber-800 border-amber-200',
        highlights: 'Weaves effortlessly through peak traffic. Sanitized helmet provided.',
        safetyScore: 'OTP & Live Tracking',
      },
      {
        id: 'govt_meter_auto',
        name: 'Govt Meter Auto',
        category: 'local' as const,
        provider: 'Official Bengaluru Auto Stand',
        type: 'Local Transport',
        icon: Navigation2,
        fareDisplay: `₹${meterFare} - ₹${meterFare + 15}`,
        minPrice: meterFare,
        studentPassNote: 'Zero App Surge • Official Meter Rate',
        estimatedTimeMinutes: meterTime,
        frequency: 'Stand at Gate 1 & 2',
        badge: 'Zero Surge Fee',
        badgeColor: 'bg-skyBrand-100 text-skyBrand-800 border-skyBrand-200',
        highlights: 'Official Karnataka Govt tariff: ₹30 first 1.8 km + ₹15/km. Pay exact meter reading.',
        safetyScore: 'Verified Stand Drivers',
      },
      {
        id: 'rapido_auto',
        name: 'Rapido Auto',
        category: 'rapido' as const,
        provider: 'Rapido Auto Fleet',
        type: 'Rapido',
        icon: Car,
        fareDisplay: `₹${rapidoAutoFare}`,
        minPrice: rapidoAutoFare,
        studentPassNote: 'Pre-fixed price, no bargaining',
        estimatedTimeMinutes: rapidoAutoTime,
        frequency: 'Pickup in 3-5 mins',
        badge: 'App Auto Value',
        badgeColor: 'bg-orange-100 text-orange-800 border-orange-200',
        highlights: 'Direct doorstep pickup via Rapido app. Direct UPI payments with zero cash hassle.',
        safetyScore: 'App Safety PIN',
      },
      {
        id: 'ola_auto',
        name: 'Ola Auto',
        category: 'ola' as const,
        provider: 'Ola Fleet',
        type: 'Ola',
        icon: Car,
        fareDisplay: `₹${olaAutoFare}`,
        minPrice: olaAutoFare,
        studentPassNote: 'Reliable doorstep Ola pickup',
        estimatedTimeMinutes: olaAutoTime,
        frequency: 'Pickup in 3-6 mins',
        badge: 'Doorstep Pickup',
        badgeColor: 'bg-lime-100 text-lime-800 border-lime-200',
        highlights: 'Book from anywhere inside campus. Ride insurance and shareable live GPS location.',
        safetyScore: 'Emergency SOS in App',
      },
      {
        id: 'ola_cab',
        name: 'Ola Mini / Prime Cab',
        category: 'ola' as const,
        provider: 'Ola Cabs',
        type: 'Ola',
        icon: Car,
        fareDisplay: `₹${olaCabFare}`,
        minPrice: olaCabFare,
        studentPassNote: 'AC Comfort • Ideal for rain & luggage',
        estimatedTimeMinutes: olaCabTime,
        frequency: 'Pickup in 4-8 mins',
        badge: 'Premium Comfort',
        badgeColor: 'bg-purple-100 text-purple-800 border-purple-200',
        highlights: 'AC hatchback or sedan. Recommended for group travel (splits 4 ways) or airport runs.',
        safetyScore: 'Highest Comfort & Security',
      },
    ];
  }, [activeDistance]);

  // Filtered & Sorted Transports
  const filteredAndSortedTransports = useMemo(() => {
    let list = transportOptions.filter((item) => {
      if (selectedCategory === 'all') return true;
      return item.category === selectedCategory;
    });

    if (sortBy === 'price_asc') {
      list = [...list].sort((a, b) => a.minPrice - b.minPrice);
    } else {
      list = [...list].sort((a, b) => a.estimatedTimeMinutes - b.estimatedTimeMinutes);
    }

    return list;
  }, [transportOptions, selectedCategory, sortBy]);

  // Analytics for Comparison Card
  const cheapestOption = useMemo(() => {
    if (transportOptions.length === 0) return null;
    return [...transportOptions].sort((a, b) => a.minPrice - b.minPrice)[0];
  }, [transportOptions]);

  const fastestOption = useMemo(() => {
    if (transportOptions.length === 0) return null;
    return [...transportOptions].sort((a, b) => a.estimatedTimeMinutes - b.estimatedTimeMinutes)[0];
  }, [transportOptions]);

  const mostExpensiveOption = useMemo(() => {
    if (transportOptions.length === 0) return null;
    return [...transportOptions].sort((a, b) => b.minPrice - a.minPrice)[0];
  }, [transportOptions]);

  const potentialSavings = useMemo(() => {
    if (!cheapestOption || !mostExpensiveOption) return 0;
    return mostExpensiveOption.minPrice - cheapestOption.minPrice;
  }, [cheapestOption, mostExpensiveOption]);

  return (
    <div className="space-y-6">
      {/* 1. Trip Planner & Destination Prompt Box */}
      <div className="bg-white rounded-3xl border border-skyBrand-100 shadow-xs p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-skyBrand-50 pb-4">
          <div>
            <h2 className="font-heading text-xl sm:text-2xl font-extrabold text-navyText flex items-center gap-2">
              <Navigation2 className="w-6 h-6 text-skyBrand-500" />
              Campus Transit &amp; Multi-Mode Fare Comparator
            </h2>
            <p className="text-xs text-navyText-400 font-medium mt-0.5">
              Compare Public Transit, Local Meter Auto, Ola, and Rapido to find the cheapest and fastest ride
            </p>
          </div>

          {hasQueried && (
            <button
              onClick={handleReset}
              className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl border border-skyBrand-200 bg-skyBrand-50 text-navyText-600 hover:bg-skyBrand-100 text-xs font-bold transition-colors w-fit"
            >
              <RotateCcw className="w-3.5 h-3.5 text-skyBrand-600" />
              <span>Change Destination</span>
            </button>
          )}
        </div>

        {/* Input Fields */}
        <form onSubmit={handleSearchSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Origin */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-navyText-500 flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
                Pickup / Starting Location:
              </label>
              <div className="relative">
                <MapPin className="w-4 h-4 text-emerald-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={pickupLocation}
                  onChange={(e) => setPickupLocation(e.target.value)}
                  placeholder="Your campus or current location..."
                  className="w-full pl-10 pr-4 py-2.5 rounded-2xl border border-skyBrand-100 bg-skyBrand-50/30 text-xs text-navyText font-bold focus:border-skyBrand-500 focus:bg-white focus:outline-none"
                />
              </div>
            </div>

            {/* Destination */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-navyText-500 flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-skyBrand-500"></span>
                Where do you want to go?
              </label>
              <div className="relative flex items-center gap-2">
                <div className="relative flex-1">
                  <Search className="w-4 h-4 text-skyBrand-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={destinationInput}
                    onChange={(e) => setDestinationInput(e.target.value)}
                    placeholder="Enter locality, metro station, tech park, or spot..."
                    className="w-full pl-10 pr-4 py-2.5 rounded-2xl border border-skyBrand-200 bg-white text-xs text-navyText font-bold focus:border-skyBrand-500 focus:outline-none shadow-2xs"
                    autoFocus={!hasQueried}
                  />
                </div>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-2xl bg-skyBrand-500 hover:bg-skyBrand-600 text-white text-xs font-extrabold shadow-sky-soft transition-all shrink-0 flex items-center gap-1.5 cursor-pointer"
                >
                  <span>Compare</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          {/* Quick Popular Destination Chips */}
          <div className="space-y-2 pt-1">
            <span className="text-[11px] font-bold text-navyText-400 block uppercase tracking-wider">
              Quick Select Popular Student Destinations:
            </span>
            <div className="flex flex-wrap items-center gap-2">
              {POPULAR_DESTINATIONS.map((spot) => {
                const isSelected = selectedDestination?.id === spot.id;
                return (
                  <button
                    key={spot.id}
                    type="button"
                    onClick={() => handleSelectPopularSpot(spot)}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all border cursor-pointer ${
                      isSelected
                        ? 'bg-skyBrand-500 border-skyBrand-500 text-white shadow-xs'
                        : 'bg-skyBrand-50/60 border-skyBrand-100/90 text-navyText-600 hover:bg-skyBrand-100 hover:border-skyBrand-200'
                    }`}
                  >
                    <MapPin className={`w-3 h-3 ${isSelected ? 'text-white' : 'text-skyBrand-500'}`} />
                    <span>{spot.name}</span>
                    <span className={`text-[10px] px-1.5 py-0.2 rounded-md ${
                      isSelected ? 'bg-white/25 text-white' : 'bg-skyBrand-100 text-skyBrand-700'
                    }`}>
                      {spot.distanceKm} km
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </form>
      </div>

      {/* 2. Before Searching Guidance State */}
      {!hasQueried ? (
        <div className="bg-gradient-to-br from-white via-skyBrand-50/30 to-white rounded-3xl border border-skyBrand-100 shadow-xs p-8 text-center space-y-4">
          <div className="w-16 h-16 rounded-3xl bg-skyBrand-100 text-skyBrand-600 mx-auto flex items-center justify-center shadow-xs">
            <Navigation2 className="w-8 h-8" />
          </div>
          <div className="max-w-md mx-auto space-y-1">
            <h3 className="font-heading text-lg font-bold text-navyText">
              Enter Your Destination to Compare All Transport
            </h3>
            <p className="text-xs text-navyText-400 font-medium leading-relaxed">
              UrbanMate calculates real-time fares for <strong>Public Transport (BMTC Bus &amp; Metro)</strong>, <strong>Local Meter Auto</strong>, <strong>Ola Cabs &amp; Autos</strong>, and <strong>Rapido Bike &amp; Autos</strong> so you never overpay.
            </p>
          </div>
          <p className="text-xs font-bold text-skyBrand-600">
            👆 Select one of the student spots above or type a custom destination to see the full price breakdown!
          </p>
        </div>
      ) : (
        /* 3. Transport Comparison View */
        <div className="space-y-6 animate-in fade-in slide-in-from-top-3 duration-300">
          {/* Price Savings & Quick Metric Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Cheapest Card */}
            {cheapestOption && (
              <div className="p-4 bg-gradient-to-br from-emerald-50 to-emerald-100/40 rounded-2xl border border-emerald-200 shadow-2xs space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-extrabold uppercase text-emerald-800 tracking-wider flex items-center gap-1">
                    <TrendingDown className="w-3.5 h-3.5" /> 🏆 Cheapest Transport
                  </span>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-200 text-emerald-900">
                    Max Value
                  </span>
                </div>
                <div className="flex items-baseline justify-between">
                  <h4 className="font-heading text-lg font-extrabold text-navyText">
                    {cheapestOption.name}
                  </h4>
                  <span className="font-heading text-2xl font-black text-emerald-700">
                    {cheapestOption.fareDisplay}
                  </span>
                </div>
                <p className="text-xs text-emerald-800 font-semibold">
                  Save up to <strong className="font-extrabold">₹{potentialSavings}</strong> compared to booking a private cab!
                </p>
              </div>
            )}

            {/* Fastest Card */}
            {fastestOption && (
              <div className="p-4 bg-gradient-to-br from-amber-50 to-amber-100/40 rounded-2xl border border-amber-200 shadow-2xs space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-extrabold uppercase text-amber-800 tracking-wider flex items-center gap-1">
                    <Zap className="w-3.5 h-3.5" /> ⚡ Fastest Transit
                  </span>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-200 text-amber-900">
                    Traffic Cutter
                  </span>
                </div>
                <div className="flex items-baseline justify-between">
                  <h4 className="font-heading text-lg font-extrabold text-navyText">
                    {fastestOption.name}
                  </h4>
                  <span className="font-heading text-2xl font-black text-amber-700">
                    ~{fastestOption.estimatedTimeMinutes} mins
                  </span>
                </div>
                <p className="text-xs text-amber-800 font-semibold">
                  Fastest route to {selectedDestination?.name || destinationInput} ({activeDistance} km)
                </p>
              </div>
            )}

            {/* Route Summary */}
            <div className="p-4 bg-white rounded-2xl border border-skyBrand-100 shadow-2xs space-y-2 flex flex-col justify-between">
              <div>
                <span className="text-[11px] font-extrabold uppercase text-navyText-400 tracking-wider block">
                  Trip Route Details
                </span>
                <h4 className="font-heading text-base font-bold text-navyText truncate mt-0.5">
                  {selectedDestination?.name || destinationInput}
                </h4>
                <p className="text-xs text-navyText-500 font-medium">
                  Distance: <strong className="text-navyText font-bold">{activeDistance} km</strong> from Christ Central Campus
                </p>
              </div>
              <div className="pt-2 border-t border-skyBrand-50 flex items-center justify-between text-xs text-skyBrand-600 font-bold">
                <span>7 Commute Modes Evaluated</span>
                <span>Bengaluru Tariff</span>
              </div>
            </div>
          </div>

          {/* Visual Cost Comparison Bar */}
          <div className="bg-white rounded-2xl border border-skyBrand-100 shadow-xs p-5 space-y-3">
            <h4 className="font-heading text-xs font-bold uppercase text-navyText-400 tracking-wider">
              Cost Comparison Bar (Cheapest to Highest)
            </h4>
            <div className="space-y-2.5">
              {[...transportOptions].sort((a, b) => a.minPrice - b.minPrice).map((t) => {
                const maxPrice = mostExpensiveOption?.minPrice || 200;
                const percent = Math.min(100, Math.max(12, Math.round((t.minPrice / maxPrice) * 100)));
                const isCheapest = t.id === cheapestOption?.id;

                return (
                  <div key={t.id} className="space-y-1">
                    <div className="flex items-center justify-between text-xs font-bold text-navyText">
                      <span className="flex items-center gap-1.5">
                        <t.icon className="w-3.5 h-3.5 text-navyText-500" />
                        {t.name}
                        {isCheapest && (
                          <span className="text-[9px] px-1.5 py-0.2 rounded bg-emerald-100 text-emerald-800 font-extrabold uppercase">
                            Cheapest
                          </span>
                        )}
                      </span>
                      <span className={isCheapest ? 'text-emerald-600 font-extrabold' : 'text-navyText-700'}>
                        {t.fareDisplay} • ~{t.estimatedTimeMinutes}m
                      </span>
                    </div>
                    <div className="w-full bg-skyBrand-50 rounded-full h-2 overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-500 ${
                          isCheapest
                            ? 'bg-emerald-500'
                            : t.category === 'public'
                            ? 'bg-teal-500'
                            : t.category === 'rapido'
                            ? 'bg-amber-500'
                            : t.category === 'local'
                            ? 'bg-skyBrand-500'
                            : 'bg-purple-500'
                        }`}
                        style={{ width: `${percent}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Filter Bar & Sort Controls */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2">
            {/* Category Filter Pills */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar">
              {[
                { id: 'all', label: 'All Modes', count: transportOptions.length },
                { id: 'public', label: 'Public Transport', count: transportOptions.filter(t => t.category === 'public').length },
                { id: 'local', label: 'Local Transport', count: transportOptions.filter(t => t.category === 'local').length },
                { id: 'rapido', label: 'Rapido', count: transportOptions.filter(t => t.category === 'rapido').length },
                { id: 'ola', label: 'Ola', count: transportOptions.filter(t => t.category === 'ola').length },
              ].map((tab) => {
                const isSelected = selectedCategory === tab.id;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setSelectedCategory(tab.id as TransportCategory)}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all border whitespace-nowrap cursor-pointer ${
                      isSelected
                        ? 'bg-navyText text-white border-navyText shadow-xs'
                        : 'bg-white text-navyText-600 border-skyBrand-100 hover:bg-skyBrand-50'
                    }`}
                  >
                    <span>{tab.label}</span>
                    <span className={`text-[10px] px-1.5 py-0.2 rounded-full font-extrabold ${
                      isSelected ? 'bg-white/20 text-white' : 'bg-skyBrand-100 text-skyBrand-700'
                    }`}>
                      {tab.count}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Sort Toggle */}
            <div className="flex items-center gap-2 shrink-0">
              <span className="text-xs text-navyText-400 font-bold flex items-center gap-1">
                <ArrowUpDown className="w-3.5 h-3.5" /> Sort:
              </span>
              <button
                onClick={() => setSortBy(sortBy === 'price_asc' ? 'time_asc' : 'price_asc')}
                className="px-3 py-1.5 rounded-xl border border-skyBrand-200 bg-white hover:bg-skyBrand-50 text-xs font-bold text-navyText transition-colors shadow-2xs"
              >
                {sortBy === 'price_asc' ? '💰 Cheapest First' : '⚡ Fastest First'}
              </button>
            </div>
          </div>

          {/* Transport Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredAndSortedTransports.map((item) => {
              const Icon = item.icon;
              const isCheapest = item.id === cheapestOption?.id;

              return (
                <div
                  key={item.id}
                  className={`bg-white rounded-3xl p-5 border transition-all flex flex-col justify-between shadow-xs hover:shadow-md ${
                    isCheapest
                      ? 'border-emerald-300 ring-2 ring-emerald-100'
                      : 'border-skyBrand-100 hover:border-skyBrand-300'
                  }`}
                >
                  <div className="space-y-3">
                    {/* Top Row */}
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className={`w-9 h-9 rounded-2xl flex items-center justify-center font-bold ${
                          isCheapest 
                            ? 'bg-emerald-500 text-white' 
                            : 'bg-skyBrand-50 text-skyBrand-600 border border-skyBrand-100'
                        }`}>
                          <Icon className="w-4 h-4" />
                        </div>
                        <div>
                          <h4 className="font-heading text-sm font-bold text-navyText">
                            {item.name}
                          </h4>
                          <span className="text-[10px] text-navyText-400 font-semibold block">
                            {item.provider}
                          </span>
                        </div>
                      </div>

                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold border ${item.badgeColor}`}>
                        {item.badge}
                      </span>
                    </div>

                    {/* Fare & Timing Header */}
                    <div className="p-3 bg-skyBrand-50/50 rounded-2xl border border-skyBrand-100/70 flex items-center justify-between">
                      <div>
                        <span className="text-[10px] text-navyText-400 font-bold uppercase tracking-wider block">
                          Estimated Fare
                        </span>
                        <span className="font-heading text-xl font-extrabold text-navyText">
                          {item.fareDisplay}
                        </span>
                      </div>

                      <div className="text-right">
                        <span className="text-[10px] text-navyText-400 font-bold uppercase tracking-wider block">
                          Travel Time
                        </span>
                        <span className="font-heading text-base font-extrabold text-skyBrand-600 flex items-center gap-1 justify-end">
                          <Clock className="w-3.5 h-3.5" /> ~{item.estimatedTimeMinutes} mins
                        </span>
                      </div>
                    </div>

                    {/* Highlights & Student Info */}
                    <p className="text-xs text-navyText-600 font-medium leading-relaxed">
                      {item.highlights}
                    </p>

                    <div className="space-y-1.5 pt-1 text-[11px] font-semibold text-navyText-500">
                      <div className="flex items-center gap-1.5 text-emerald-700">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                        <span>{item.studentPassNote}</span>
                      </div>
                      <div className="flex items-center gap-1.5 text-navyText-400">
                        <Zap className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                        <span>Availability: <strong>{item.frequency}</strong></span>
                      </div>
                    </div>
                  </div>

                  {/* Card Bottom CTA */}
                  <div className="pt-4 mt-4 border-t border-skyBrand-50 flex items-center justify-between">
                    <span className="text-[10px] font-bold text-navyText-400">
                      {item.safetyScore}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        if (item.category === 'rapido') {
                          window.open('https://rapido.bike', '_blank');
                        } else if (item.category === 'ola') {
                          window.open('https://www.olacabs.com', '_blank');
                        } else if (item.category === 'public') {
                          alert(`BMTC Bus Routes & Metro feeder details for ${selectedDestination?.name || destinationInput} are active at Gate 1.`);
                        } else {
                          alert(`Official meter auto stand is active right outside Gate 1 & 2.`);
                        }
                      }}
                      className="px-3.5 py-1.5 rounded-xl bg-skyBrand-50 hover:bg-skyBrand-500 text-skyBrand-700 hover:text-white text-xs font-bold border border-skyBrand-200 transition-colors cursor-pointer flex items-center gap-1"
                    >
                      <span>{item.category === 'public' || item.category === 'local' ? 'Route Guide' : 'Open App'}</span>
                      <ChevronRight className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* 4. Safety & Emergency Hotline Corridor (Always Accessible) */}
      <div className="bg-white rounded-3xl border border-skyBrand-100 shadow-xs p-5 sm:p-6 space-y-4">
        <div className="flex items-center justify-between border-b border-skyBrand-50 pb-3">
          <div className="flex items-center gap-2">
            <ShieldAlert className="w-5 h-5 text-emerald-600" />
            <h3 className="font-heading font-bold text-sm text-navyText">
              Campus Night Safety &amp; Emergency SOS Hotlines
            </h3>
          </div>
          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-emerald-50 text-emerald-700 border border-emerald-100">
            Illuminated Corridor Active
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
          <div className="p-3 bg-skyBrand-50/50 rounded-2xl border border-skyBrand-100 space-y-1">
            <span className="font-bold text-navyText block">Christ Campus Security (Gate 1 &amp; 2)</span>
            <a href="tel:+918040129100" className="text-skyBrand-600 font-extrabold text-sm hover:underline block">
              080-4012-9100
            </a>
            <span className="text-[10px] text-navyText-400 font-medium">Stationed 24/7 at main gates</span>
          </div>

          <div className="p-3 bg-rose-50/60 rounded-2xl border border-rose-100 space-y-1">
            <span className="font-bold text-navyText block">Bengaluru Police SOS</span>
            <a href="tel:112" className="text-rose-600 font-extrabold text-sm hover:underline block">
              Dial 112
            </a>
            <span className="text-[10px] text-rose-500 font-medium">Instant police PCR response</span>
          </div>

          <div className="p-3 bg-purple-50/60 rounded-2xl border border-purple-100 space-y-1">
            <span className="font-bold text-navyText block">Women Student Safety Helpline</span>
            <a href="tel:1091" className="text-purple-600 font-extrabold text-sm hover:underline block">
              Dial 1091
            </a>
            <span className="text-[10px] text-purple-500 font-medium">Dedicated student transit helpline</span>
          </div>
        </div>
      </div>
    </div>
  );
}
