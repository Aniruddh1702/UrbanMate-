'use client';

import React from 'react';
import { AccommodationListingDTO, TargetGender, Amenity } from '@urbanmate/shared';
import {
  Crown,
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
  Sparkles,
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
    <div className="flex flex-col h-full rounded-sm overflow-hidden bg-[#0C121E] border border-gold-DEFAULT/25 hover:border-gold-DEFAULT/60 transition-all duration-300 shadow-royal-card group">
      {/* Visual Header / Architectural Photo */}
      <div className="relative h-52 w-full bg-[#070A10] overflow-hidden border-b border-gold-DEFAULT/20">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={heroImage}
          alt={listing.title}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          loading="lazy"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0C121E] via-transparent to-black/50" />

        {/* Regal Badges Header */}
        <div className="absolute top-3 left-3 flex items-center gap-1.5 z-10 font-display text-[10px]">
          <span className="px-2.5 py-1 bg-[#060910]/90 border border-gold-DEFAULT/30 text-gold-300 tracking-wider uppercase font-semibold">
            {genderCode}
          </span>
          {listing.isVerified && (
            <span className="flex items-center gap-1 px-2 py-1 bg-gradient-to-r from-emerald-950/90 to-[#07241A] border border-emerald-500/40 text-emerald-300 font-semibold shadow-sm">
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
            className={`px-2.5 py-1 border text-[10px] font-display transition-colors ${
              isSaved
                ? 'bg-rose-950/80 border-rose-400 text-rose-300 font-bold'
                : 'bg-[#060910]/85 border-gold-DEFAULT/30 text-gold-200 hover:text-white hover:border-gold-DEFAULT'
            }`}
            title={isSaved ? 'Remove from Shortlist' : 'Save Residence'}
          >
            {isSaved ? '♥ SHORTLISTED' : '♡ SHORTLIST'}
          </button>
        </div>

        {/* Distance Isochrone Tag */}
        <div className="absolute bottom-2.5 left-3 font-serif-italic text-xs text-gold-200 flex items-center gap-1.5">
          <MapPin className="w-3.5 h-3.5 text-gold-DEFAULT" />
          <span>350m · ~4 min pedestrian stroll to campus gate</span>
        </div>
      </div>

      {/* Specification Content */}
      <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
        {/* Title & Locality */}
        <div>
          <div className="flex items-start justify-between gap-2">
            <h3
              onClick={() => onViewDetails?.(listing)}
              className="font-serif text-lg font-bold text-white hover:text-gold-200 cursor-pointer transition-colors line-clamp-1"
            >
              {listing.title}
            </h3>
            <span className="font-display text-[10px] text-gold-DEFAULT/60 tracking-widest shrink-0 mt-1">
              EST. SUITE
            </span>
          </div>
          <p className="font-serif-italic text-xs text-steel-400 mt-0.5 line-clamp-1">
            {listing.locality || 'Koramangala 4th Block'}, {listing.address || 'Bengaluru'}
          </p>
        </div>

        {/* Regal Rental Tariff Ledger */}
        <div className="border border-gold-DEFAULT/25 bg-[#080D16] p-2.5 rounded-sm">
          <div className="grid grid-cols-3 border-b border-gold-DEFAULT/15 pb-1 text-[9px] font-display text-gold-400 uppercase tracking-wider">
            <span>Single Suite</span>
            <span className="text-center">Double Shared</span>
            <span className="text-right">Triple Shared</span>
          </div>
          <div className="grid grid-cols-3 pt-2 text-white font-tabular text-xs">
            <span className="text-steel-300">₹{single.toLocaleString('en-IN')}</span>
            <span className="text-center text-steel-300">₹{double.toLocaleString('en-IN')}</span>
            <span className="text-right text-gold-DEFAULT font-bold">₹{triple.toLocaleString('en-IN')}</span>
          </div>
        </div>

        {/* Regal Inclusions Chips */}
        <div className="grid grid-cols-2 gap-2 text-[11px] font-serif">
          <div className={`flex items-center gap-1.5 p-1.5 border rounded-sm ${hasMeals ? 'border-gold-DEFAULT/30 bg-[#0E1624] text-gold-200' : 'border-gold-DEFAULT/10 text-steel-600'}`}>
            <Utensils className="w-3 h-3 text-gold-DEFAULT" />
            <span className="truncate">{hasMeals ? 'Artisanal Dining Included' : 'Dining Optional'}</span>
          </div>
          <div className={`flex items-center gap-1.5 p-1.5 border rounded-sm ${hasWifi ? 'border-gold-DEFAULT/30 bg-[#0E1624] text-gold-200' : 'border-gold-DEFAULT/10 text-steel-600'}`}>
            <Wifi className="w-3 h-3 text-gold-DEFAULT" />
            <span className="truncate">{hasWifi ? 'High-Speed Fiber Wi-Fi' : 'Standard Internet'}</span>
          </div>
          <div className={`flex items-center gap-1.5 p-1.5 border rounded-sm ${hasAc ? 'border-gold-DEFAULT/30 bg-[#0E1624] text-gold-200' : 'border-gold-DEFAULT/10 text-steel-600'}`}>
            <Wind className="w-3 h-3 text-gold-DEFAULT" />
            <span className="truncate">{hasAc ? 'Full Climate Control' : 'Natural Airflow'}</span>
          </div>
          <div className={`flex items-center gap-1.5 p-1.5 border rounded-sm ${hasBackup ? 'border-gold-DEFAULT/30 bg-[#0E1624] text-gold-200' : 'border-gold-DEFAULT/10 text-steel-600'}`}>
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
                ? 'bg-gold-DEFAULT/20 border-gold-DEFAULT text-gold-DEFAULT font-bold'
                : 'border-gold-DEFAULT/30 text-steel-300 hover:text-white hover:border-gold-DEFAULT'
            }`}
          >
            <Scale className="w-3.5 h-3.5" />
            <span>{isCompared ? 'IN COMPARISON' : 'COMPARE'}</span>
          </button>

          <div className="flex items-center gap-2">
            <a
              href={`https://wa.me/919876543210?text=${encodeURIComponent(
                `Salutations, I am inquiring regarding scholar residence availability at ${listing.title} via UrbanMate.`
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="px-3 py-1.5 border border-gold-DEFAULT/30 hover:border-emerald-400 hover:text-emerald-300 text-steel-300 text-xs font-serif flex items-center gap-1.5 transition-colors rounded-sm"
            >
              <Phone className="w-3 h-3 text-gold-DEFAULT" />
              <span>Concierge</span>
            </a>

            <button
              type="button"
              onClick={() => onViewDetails?.(listing)}
              className="px-3.5 py-1.5 btn-gold rounded-sm text-xs flex items-center gap-1 transition-all"
            >
              <span>VIEW ESTATE</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
