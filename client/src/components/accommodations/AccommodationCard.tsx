'use client';

import React from 'react';
import { AccommodationListingDTO, TargetGender, Amenity } from '@urbanmate/shared';
import {
  ShieldCheck,
  MapPin,
  Wifi,
  Zap,
  Utensils,
  Wind,
  Heart,
  Scale,
  ArrowUpRight,
  Phone,
  Check,
} from 'lucide-react';

interface AccommodationCardProps {
  listing: AccommodationListingDTO;
  isCompared?: boolean;
  isSaved?: boolean;
  onToggleCompare?: (listing: AccommodationListingDTO) => void;
  onToggleSave?: (listingId: string) => void;
  onViewDetails?: (listing: AccommodationListingDTO) => void;
}

export default function AccommodationCard({
  listing,
  isCompared = false,
  isSaved = false,
  onToggleCompare,
  onToggleSave,
  onViewDetails,
}: AccommodationCardProps) {
  // Determine pricing schedule
  const single = listing.pricing?.singleOccupancyPrice || 16000;
  const double = listing.pricing?.doubleOccupancyPrice || 11000;
  const triple = listing.pricing?.tripleOccupancyPrice || 8500;

  // Format gender label
  const genderCode = {
    [TargetGender.BOYS]: 'BOYS ONLY',
    [TargetGender.GIRLS]: 'GIRLS ONLY',
    [TargetGender.CO_ED]: 'CO-LIVING',
  }[listing.targetGender] || 'STUDENT';

  // Photo
  const heroImage =
    listing.images && listing.images.length > 0
      ? listing.images[0].url
      : 'https://images.unsplash.com/photo-1555854877-bab0e564b8d5?auto=format&fit=crop&w=800&q=80';

  const hasWifi = listing.amenities?.includes(Amenity.WIFI);
  const hasAc = listing.amenities?.includes(Amenity.AC);
  const hasMeals = listing.amenities?.includes(Amenity.FOOD_INCLUDED);
  const hasBackup = listing.amenities?.includes(Amenity.POWER_BACKUP);

  return (
    <div className="terminal-card flex flex-col h-full rounded-sm overflow-hidden group">
      {/* Visual Header / Architectural Photo */}
      <div className="relative h-48 w-full bg-[#08090C] overflow-hidden border-b border-surface-border">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={heroImage}
          alt={listing.title}
          className="w-full h-full object-cover transition-opacity duration-200 group-hover:opacity-90"
          loading="lazy"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#090A0D] via-transparent to-black/40" />

        {/* Technical Badges Header */}
        <div className="absolute top-2.5 left-2.5 flex items-center gap-1.5 z-10 font-mono text-[10px]">
          <span className="px-1.5 py-0.5 bg-[#090A0D]/90 border border-surface-border text-steel-200 tracking-wider">
            {genderCode}
          </span>
          {listing.isVerified && (
            <span className="flex items-center gap-1 px-1.5 py-0.5 bg-signal-emerald/20 border border-signal-emerald/40 text-signal-emerald font-semibold">
              <ShieldCheck className="w-3 h-3" />
              <span>VERIFIED_AUDIT</span>
            </span>
          )}
        </div>

        {/* Action Controls */}
        <div className="absolute top-2.5 right-2.5 flex items-center gap-1.5 z-10">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onToggleSave?.(listing.id);
            }}
            className={`px-2 py-1 border text-[10px] font-mono transition-colors ${
              isSaved
                ? 'bg-signal-rose/20 border-signal-rose text-signal-rose font-bold'
                : 'bg-[#090A0D]/90 border-surface-border text-steel-300 hover:text-white'
            }`}
            title={isSaved ? 'Remove from Saved' : 'Save Property'}
          >
            {isSaved ? '★ SAVED' : '☆ SAVE'}
          </button>
        </div>

        {/* Distance Isochrone Tag */}
        <div className="absolute bottom-2 left-2.5 font-mono text-[11px] text-steel-300 flex items-center gap-1.5">
          <MapPin className="w-3 h-3 text-signal-amber" />
          <span>350m · ~4 MIN TO CAMPUS GATE</span>
        </div>
      </div>

      {/* Specification Content */}
      <div className="p-4 flex-1 flex flex-col justify-between space-y-4">
        {/* Title & Coordinates */}
        <div>
          <div className="flex items-start justify-between gap-2">
            <h3
              onClick={() => onViewDetails?.(listing)}
              className="font-medium text-sm text-white hover:text-signal-amber cursor-pointer transition-colors line-clamp-1"
            >
              {listing.title}
            </h3>
            <span className="font-mono text-[10px] text-steel-500 shrink-0">
              ID_{listing.id.slice(-4).toUpperCase()}
            </span>
          </div>
          <p className="text-xs text-steel-400 mt-0.5 line-clamp-1">
            {listing.locality || 'Koramangala 4th Block'}, {listing.address || 'Bengaluru'}
          </p>
        </div>

        {/* Room Price Ledger Table */}
        <div className="border border-surface-border bg-[#0C0E14] text-[11px] font-mono">
          <div className="grid grid-cols-3 border-b border-surface-border text-steel-500 py-1 px-2 text-[10px] uppercase">
            <span>Single</span>
            <span className="text-center">Double</span>
            <span className="text-right">Triple</span>
          </div>
          <div className="grid grid-cols-3 py-1.5 px-2 text-white font-tabular">
            <span className="text-steel-200">₹{single.toLocaleString('en-IN')}</span>
            <span className="text-center text-steel-200">₹{double.toLocaleString('en-IN')}</span>
            <span className="text-right text-signal-amber font-semibold">₹{triple.toLocaleString('en-IN')}</span>
          </div>
        </div>

        {/* Telemetry Amenities Chips */}
        <div className="grid grid-cols-2 gap-1.5 text-[10px] font-mono text-steel-400">
          <div className={`flex items-center gap-1.5 px-2 py-1 border ${hasMeals ? 'border-surface-border bg-surface-subtle text-steel-200' : 'border-surface-border/50 text-steel-600'}`}>
            <Utensils className="w-3 h-3 text-signal-amber" />
            <span>{hasMeals ? '3X_MEALS_INC' : 'NO_MEALS'}</span>
          </div>
          <div className={`flex items-center gap-1.5 px-2 py-1 border ${hasWifi ? 'border-surface-border bg-surface-subtle text-steel-200' : 'border-surface-border/50 text-steel-600'}`}>
            <Wifi className="w-3 h-3 text-signal-cyan" />
            <span>{hasWifi ? '100MBPS_WIFI' : 'WIFI_BASIC'}</span>
          </div>
          <div className={`flex items-center gap-1.5 px-2 py-1 border ${hasAc ? 'border-surface-border bg-surface-subtle text-steel-200' : 'border-surface-border/50 text-steel-600'}`}>
            <Wind className="w-3 h-3 text-signal-blue" />
            <span>{hasAc ? 'CLIMATE_AC' : 'VENTILATION'}</span>
          </div>
          <div className={`flex items-center gap-1.5 px-2 py-1 border ${hasBackup ? 'border-surface-border bg-surface-subtle text-steel-200' : 'border-surface-border/50 text-steel-600'}`}>
            <Zap className="w-3 h-3 text-signal-emerald" />
            <span>{hasBackup ? '24/7_DG_BACKUP' : 'GRID_POWER'}</span>
          </div>
        </div>

        {/* Action Controls Ledger */}
        <div className="pt-2 border-t border-surface-border flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => onToggleCompare?.(listing)}
            className={`px-2.5 py-1.5 border text-[11px] font-mono transition-colors flex items-center gap-1.5 ${
              isCompared
                ? 'bg-signal-blue/20 border-signal-blue text-signal-blue font-semibold'
                : 'border-surface-border text-steel-400 hover:text-white hover:border-steel-500'
            }`}
          >
            <Scale className="w-3 h-3" />
            <span>{isCompared ? 'IN_COMPARE' : 'COMPARE'}</span>
          </button>

          <div className="flex items-center gap-2">
            <a
              href={`https://wa.me/919876543210?text=${encodeURIComponent(
                `Hello Warden, I am inquiring about student room vacancies at ${listing.title} via UrbanMate.`
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="px-2.5 py-1.5 border border-surface-border hover:border-signal-emerald hover:text-signal-emerald text-steel-300 text-[11px] font-mono flex items-center gap-1 transition-colors"
            >
              <Phone className="w-3 h-3" />
              <span>WARDEN</span>
            </a>

            <button
              type="button"
              onClick={() => onViewDetails?.(listing)}
              className="px-3 py-1.5 bg-signal-amber hover:bg-amber-400 text-obsidian-950 font-semibold text-[11px] font-mono flex items-center gap-1 transition-colors"
            >
              <span>INSPECT</span>
              <ArrowUpRight className="w-3 h-3" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
