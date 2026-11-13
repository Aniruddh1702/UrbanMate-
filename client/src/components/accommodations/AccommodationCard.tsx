'use client';

import React from 'react';
import { AccommodationListingDTO, TargetGender, Amenity } from '@urbanmate/shared';
import { ShieldCheck, MapPin, Wifi, Zap, Utensils, Wind, Heart, Scale } from 'lucide-react';
import SpatialCard from '../3d/SpatialCard';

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
  // Determine starting price
  const startingPrice =
    listing.pricing?.singleOccupancyPrice ||
    listing.pricing?.doubleOccupancyPrice ||
    listing.pricing?.tripleOccupancyPrice ||
    7500;

  // Format gender label
  const genderBadge = {
    [TargetGender.BOYS]: { label: 'Boys Only', bg: 'bg-[#0D4744]/10 text-[#0D4744] border-[#0D4744]/20' },
    [TargetGender.GIRLS]: { label: 'Girls Only', bg: 'bg-[#E06D3B]/10 text-[#E06D3B] border-[#E06D3B]/20' },
    [TargetGender.CO_ED]: { label: 'Co-Living', bg: 'bg-amber-100 text-amber-800 border-amber-200' },
  }[listing.targetGender] || { label: 'Co-Living', bg: 'bg-stone-100 text-stone-700 border-stone-200' };

  // Photo fallback
  const heroImage =
    listing.images && listing.images.length > 0
      ? listing.images[0].url
      : 'https://images.unsplash.com/photo-1555854877-bab0e564b8d5?auto=format&fit=crop&w=800&q=80';

  const hasWifi = listing.amenities?.includes(Amenity.WIFI);
  const hasAc = listing.amenities?.includes(Amenity.AC);
  const hasMeals = listing.amenities?.includes(Amenity.FOOD_INCLUDED);
  const hasBackup = listing.amenities?.includes(Amenity.POWER_BACKUP);

  return (
    <SpatialCard className="flex flex-col h-full bg-[#FFFFFF] border border-[#E9E3D5] rounded-2xl overflow-hidden hover:border-[#0D4744] transition-colors shadow-sm">
      {/* Visual Header / Image Container */}
      <div className="relative h-48 w-full bg-stone-200 overflow-hidden group">
        <img
          src={heroImage}
          alt={listing.title}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          loading="lazy"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/20" />

        {/* Top Floating Badges */}
        <div className="absolute top-3 left-3 flex items-center gap-1.5 flex-wrap">
          <span className={`text-xs font-semibold px-2.5 py-1 rounded-full border backdrop-blur-md ${genderBadge.bg}`}>
            {genderBadge.label}
          </span>
          {listing.isVerified && (
            <span className="flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-full bg-[#0D4744] text-white shadow-sm">
              <ShieldCheck className="w-3.5 h-3.5" />
              Verified Safe
            </span>
          )}
        </div>

        {/* Save Bookmark Action */}
        <button
          onClick={(e) => {
            e.stopPropagation();
            onToggleSave?.(listing.id);
          }}
          className={`absolute top-3 right-3 p-2 rounded-full backdrop-blur-md transition-all shadow-md ${
            isSaved ? 'bg-[#E06D3B] text-white' : 'bg-white/80 text-stone-700 hover:bg-white'
          }`}
          title={isSaved ? 'Remove from saved' : 'Save accommodation'}
        >
          <Heart className={`w-4 h-4 ${isSaved ? 'fill-current' : ''}`} />
        </button>

        {/* Distance & Campus Overlay */}
        <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between text-white text-xs">
          <span className="flex items-center gap-1 font-medium bg-black/40 backdrop-blur-sm px-2 py-1 rounded-md">
            <MapPin className="w-3.5 h-3.5 text-[#E06D3B]" />
            {listing.locality || 'Campus Vicinity'}
          </span>
          <span className="font-semibold bg-[#E06D3B] px-2 py-0.5 rounded text-white shadow">
            ₹{startingPrice.toLocaleString('en-IN')}<span className="text-[10px] font-normal">/mo</span>
          </span>
        </div>
      </div>

      {/* Details Body */}
      <div className="p-4 flex-1 flex flex-col justify-between">
        <div>
          <h3 className="font-bold text-[#1A1A1A] text-lg leading-snug line-clamp-1 mb-1">
            {listing.title}
          </h3>
          <p className="text-xs text-stone-500 line-clamp-2 mb-3">
            {listing.description || 'Verified student residence equipped with study desks, high-speed WiFi, security, and meal options.'}
          </p>

          {/* Room Pricing Matrix */}
          <div className="grid grid-cols-3 gap-1.5 p-2 bg-[#FBF9F5] border border-[#E9E3D5] rounded-xl mb-3 text-center">
            <div className="p-1">
              <span className="block text-[10px] font-medium text-stone-500 uppercase">Single</span>
              <span className="text-xs font-bold text-[#1A1A1A]">
                {listing.pricing?.singleOccupancyPrice ? `₹${listing.pricing.singleOccupancyPrice.toLocaleString('en-IN')}` : 'N/A'}
              </span>
            </div>
            <div className="p-1 border-x border-[#E9E3D5]">
              <span className="block text-[10px] font-medium text-stone-500 uppercase">Double</span>
              <span className="text-xs font-bold text-[#1A1A1A]">
                {listing.pricing?.doubleOccupancyPrice ? `₹${listing.pricing.doubleOccupancyPrice.toLocaleString('en-IN')}` : 'N/A'}
              </span>
            </div>
            <div className="p-1">
              <span className="block text-[10px] font-medium text-stone-500 uppercase">Triple</span>
              <span className="text-xs font-bold text-[#1A1A1A]">
                {listing.pricing?.tripleOccupancyPrice ? `₹${listing.pricing.tripleOccupancyPrice.toLocaleString('en-IN')}` : 'N/A'}
              </span>
            </div>
          </div>

          {/* Quick Amenities Chips */}
          <div className="flex flex-wrap gap-1.5 mb-4">
            {hasWifi && (
              <span className="inline-flex items-center gap-1 text-[11px] font-medium text-stone-700 bg-stone-100 px-2 py-0.5 rounded">
                <Wifi className="w-3 h-3 text-[#0D4744]" /> WiFi
              </span>
            )}
            {hasBackup && (
              <span className="inline-flex items-center gap-1 text-[11px] font-medium text-stone-700 bg-stone-100 px-2 py-0.5 rounded">
                <Zap className="w-3 h-3 text-amber-600" /> Power Backup
              </span>
            )}
            {hasMeals && (
              <span className="inline-flex items-center gap-1 text-[11px] font-medium text-stone-700 bg-stone-100 px-2 py-0.5 rounded">
                <Utensils className="w-3 h-3 text-[#E06D3B]" /> Meals
              </span>
            )}
            {hasAc && (
              <span className="inline-flex items-center gap-1 text-[11px] font-medium text-stone-700 bg-stone-100 px-2 py-0.5 rounded">
                <Wind className="w-3 h-3 text-sky-600" /> AC
              </span>
            )}
          </div>
        </div>

        {/* Action Row */}
        <div className="pt-3 border-t border-[#E9E3D5] flex items-center justify-between gap-2">
          {/* Compare Checkbox Toggle */}
          <button
            type="button"
            onClick={() => onToggleCompare?.(listing)}
            className={`flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1.5 rounded-lg border transition-all ${
              isCompared
                ? 'bg-[#0D4744] text-white border-[#0D4744]'
                : 'bg-white text-stone-700 border-stone-300 hover:border-[#0D4744]'
            }`}
          >
            <Scale className="w-3.5 h-3.5" />
            {isCompared ? 'Compared' : 'Compare'}
          </button>

          {/* View Details Modal / Page */}
          <button
            type="button"
            onClick={() => onViewDetails?.(listing)}
            className="flex-1 text-xs font-bold text-center py-2 px-3 rounded-lg bg-[#0D4744] text-white hover:bg-[#093533] transition-colors shadow-sm"
          >
            View Details
          </button>
        </div>
      </div>
    </SpatialCard>
  );
}
