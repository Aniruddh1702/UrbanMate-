'use client';

import React from 'react';
import { AccommodationListingDTO, TargetGender, Amenity } from '@urbanmate/shared';
import {
  Crown,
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
    [TargetGender.BOYS]: 'GENTLEMEN SCHOLARS',
    [TargetGender.GIRLS]: 'LADIES RESIDENCE',
    [TargetGender.CO_ED]: 'CO-LIVING ESTATE',
  }[listing.targetGender] || 'SCHOLAR RESIDENCE';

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
    <div className="royal-card flex flex-col h-full rounded-sm overflow-hidden bg-white group">
      {/* Visual Header / Architectural Photo */}
      <div className="relative h-52 w-full bg-stone-100 overflow-hidden border-b border-gold-DEFAULT/25">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={heroImage}
          alt={listing.title}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          loading="lazy"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/30" />

        {/* Regal Badges Header */}
        <div className="absolute top-3 left-3 flex items-center gap-1.5 z-10 font-display text-[10px]">
          <span className="px-2.5 py-1 bg-white/95 border border-gold-DEFAULT/40 text-oxford-DEFAULT tracking-wider uppercase font-bold shadow-xs">
            {genderCode}
          </span>
          {listing.isVerified && (
            <span className="flex items-center gap-1 px-2 py-1 bg-oxford-DEFAULT text-white font-semibold shadow-xs">
              <Crown className="w-3 h-3 text-gold-DEFAULT" />
              <span>SOVEREIGN VERIFIED</span>
            </span>
          )}
        </div>

        {/* Action Controls */}
        <div className="absolute top-3 right-3 flex items-center gap-1.5 z-10">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onToggleSave?.(listing.id);
            }}
            className={`px-2.5 py-1 border text-[10px] font-display transition-all shadow-xs ${
              isSaved
                ? 'bg-rose-50 border-rose-400 text-rose-700 font-bold'
                : 'bg-white/95 border-gold-DEFAULT/40 text-oxford-DEFAULT hover:text-rose-600 hover:border-rose-400'
            }`}
            title={isSaved ? 'Remove from Shortlist' : 'Save Residence'}
          >
            {isSaved ? '♥ SHORTLISTED' : '♡ SHORTLIST'}
          </button>
        </div>

        {/* Distance Isochrone Tag */}
        <div className="absolute bottom-2.5 left-3 font-serif-italic text-xs text-white flex items-center gap-1.5 drop-shadow-sm">
          <MapPin className="w-3.5 h-3.5 text-gold-DEFAULT" />
          <span>350m · ~4 min stroll to campus portal</span>
        </div>
      </div>

      {/* Specification Content */}
      <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
        {/* Title & Locality */}
        <div>
          <div className="flex items-start justify-between gap-2">
            <h3
              onClick={() => onViewDetails?.(listing)}
              className="font-serif text-lg font-bold text-oxford-DEFAULT hover:text-gold-600 cursor-pointer transition-colors line-clamp-1"
            >
              {listing.title}
            </h3>
            <span className="font-display text-[10px] text-gold-600 tracking-wider shrink-0 mt-1">
              ESTATE
            </span>
          </div>
          <p className="font-serif-italic text-xs text-stone-500 mt-0.5 line-clamp-1">
            {listing.locality || 'Koramangala 4th Block'}, {listing.address || 'Bengaluru'}
          </p>
        </div>

        {/* Regal Rental Tariff Ledger */}
        <div className="border border-gold-DEFAULT/25 bg-parchment-50 p-2.5 rounded-sm">
          <div className="grid grid-cols-3 border-b border-gold-DEFAULT/15 pb-1 text-[9px] font-display text-stone-500 uppercase tracking-wider">
            <span>Single Suite</span>
            <span className="text-center">Double Shared</span>
            <span className="text-right">Triple Shared</span>
          </div>
          <div className="grid grid-cols-3 pt-2 font-tabular text-xs">
            <span className="text-stone-700 font-semibold">₹{single.toLocaleString('en-IN')}</span>
            <span className="text-center text-stone-700 font-semibold">₹{double.toLocaleString('en-IN')}</span>
            <span className="text-right text-oxford-DEFAULT font-bold">₹{triple.toLocaleString('en-IN')}</span>
          </div>
        </div>

        {/* Regal Inclusions Chips */}
        <div className="grid grid-cols-2 gap-2 text-[11px] font-serif">
          <div className={`flex items-center gap-1.5 p-1.5 border rounded-sm ${hasMeals ? 'border-gold-DEFAULT/30 bg-gold-50/50 text-stone-800' : 'border-stone-200 text-stone-400'}`}>
            <Utensils className="w-3 h-3 text-gold-DEFAULT" />
            <span className="truncate">{hasMeals ? 'Artisanal Dining Included' : 'Dining Optional'}</span>
          </div>
          <div className={`flex items-center gap-1.5 p-1.5 border rounded-sm ${hasWifi ? 'border-gold-DEFAULT/30 bg-gold-50/50 text-stone-800' : 'border-stone-200 text-stone-400'}`}>
            <Wifi className="w-3 h-3 text-gold-DEFAULT" />
            <span className="truncate">{hasWifi ? 'High-Speed Fiber Wi-Fi' : 'Standard Internet'}</span>
          </div>
          <div className={`flex items-center gap-1.5 p-1.5 border rounded-sm ${hasAc ? 'border-gold-DEFAULT/30 bg-gold-50/50 text-stone-800' : 'border-stone-200 text-stone-400'}`}>
            <Wind className="w-3 h-3 text-gold-DEFAULT" />
            <span className="truncate">{hasAc ? 'Full Climate Control' : 'Natural Airflow'}</span>
          </div>
          <div className={`flex items-center gap-1.5 p-1.5 border rounded-sm ${hasBackup ? 'border-gold-DEFAULT/30 bg-gold-50/50 text-stone-800' : 'border-stone-200 text-stone-400'}`}>
            <Zap className="w-3 h-3 text-gold-DEFAULT" />
            <span className="truncate">{hasBackup ? '24/7 Power Reserve' : 'Standard Utility'}</span>
          </div>
        </div>

        {/* Action Controls Ledger */}
        <div className="pt-3 border-t border-gold-DEFAULT/20 flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => onToggleCompare?.(listing)}
            className={`px-3 py-1.5 border text-xs font-display transition-colors flex items-center gap-1.5 rounded-sm ${
              isCompared
                ? 'bg-gold-50 border-gold-DEFAULT text-oxford-DEFAULT font-bold'
                : 'border-stone-300 text-stone-600 hover:text-oxford-DEFAULT hover:border-gold-DEFAULT'
            }`}
          >
            <Scale className="w-3.5 h-3.5 text-gold-DEFAULT" />
            <span>{isCompared ? 'IN COMPARISON' : 'COMPARE'}</span>
          </button>

          <div className="flex items-center gap-2">
            <a
              href={`https://wa.me/919876543210?text=${encodeURIComponent(
                `Salutations, I am inquiring regarding scholar residence availability at ${listing.title} via UrbanMate.`
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="px-3 py-1.5 border border-gold-DEFAULT/40 hover:border-emerald-600 hover:text-emerald-700 text-stone-700 text-xs font-serif flex items-center gap-1.5 transition-colors rounded-sm bg-white"
            >
              <Phone className="w-3 h-3 text-gold-DEFAULT" />
              <span>Concierge</span>
            </a>

            <button
              type="button"
              onClick={() => onViewDetails?.(listing)}
              className="px-3.5 py-1.5 btn-oxford rounded-sm text-xs flex items-center gap-1 transition-all"
            >
              <span>VIEW ESTATE</span>
              <ArrowUpRight className="w-3.5 h-3.5 text-gold-DEFAULT" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
