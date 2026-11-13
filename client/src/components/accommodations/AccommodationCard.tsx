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
  Star,
  Eye,
  CheckCircle2,
  Phone,
} from 'lucide-react';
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
  // Determine lowest starting price
  const startingPrice =
    listing.pricing?.tripleOccupancyPrice ||
    listing.pricing?.doubleOccupancyPrice ||
    listing.pricing?.singleOccupancyPrice ||
    8000;

  // Format gender label
  const genderBadge = {
    [TargetGender.BOYS]: { label: 'Boys Only', bg: 'bg-[#0D4744]/10 text-[#0D4744] border-[#0D4744]/20' },
    [TargetGender.GIRLS]: { label: 'Girls Only', bg: 'bg-[#E06D3B]/10 text-[#E06D3B] border-[#E06D3B]/20' },
    [TargetGender.CO_ED]: { label: 'Co-Living', bg: 'bg-emerald-50 text-emerald-800 border-emerald-200' },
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
    <SpatialCard className="flex flex-col h-full bg-white border border-[#E8E4DC] rounded-3xl overflow-hidden hover:border-[#0D4744] transition-all duration-300 shadow-sm hover:shadow-xl group">
      {/* Visual Header / Image Container */}
      <div className="relative h-52 w-full bg-stone-200 overflow-hidden">
        <img
          src={heroImage}
          alt={listing.title}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
          loading="lazy"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />

        {/* Top Badges */}
        <div className="absolute top-3.5 left-3.5 flex items-center gap-2 z-10">
          <span className={`px-2.5 py-1 rounded-full text-[10px] font-extrabold uppercase tracking-wider border shadow-sm backdrop-blur-md bg-white/95 ${genderBadge.bg}`}>
            {genderBadge.label}
          </span>
          {listing.isVerified && (
            <span className="flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-extrabold bg-[#0D4744] text-white shadow-sm">
              <ShieldCheck className="w-3 h-3 text-[#E06D3B]" />
              <span>Verified PG</span>
            </span>
          )}
        </div>

        {/* Action Pills Top Right */}
        <div className="absolute top-3.5 right-3.5 flex items-center gap-1.5 z-10">
          <button
            onClick={(e) => {
              e.stopPropagation();
              onToggleSave?.(listing.id);
            }}
            className={`p-2 rounded-full backdrop-blur-md shadow-md transition-all ${
              isSaved
                ? 'bg-rose-50 text-rose-600 scale-110'
                : 'bg-white/90 text-stone-600 hover:text-rose-600 hover:bg-white'
            }`}
            title={isSaved ? 'Remove from Saved' : 'Save to Dashboard'}
          >
            <Heart className={`w-4 h-4 ${isSaved ? 'fill-rose-600' : ''}`} />
          </button>
        </div>

        {/* Price & Rating Overlay in Image Bottom */}
        <div className="absolute bottom-3.5 left-3.5 right-3.5 flex items-end justify-between text-white z-10">
          <div>
            <span className="text-[11px] font-medium text-stone-200 block">Starting from</span>
            <div className="flex items-baseline gap-1">
              <span className="text-2xl font-black text-white">₹{startingPrice.toLocaleString()}</span>
              <span className="text-xs text-stone-300 font-medium">/ mo</span>
            </div>
          </div>

          <div className="flex items-center gap-1 px-2.5 py-1 rounded-xl bg-black/40 backdrop-blur-md border border-white/20 text-xs font-bold text-amber-300">
            <Star className="w-3.5 h-3.5 fill-amber-300" />
            <span>{listing.averageRating.toFixed(1)}</span>
            <span className="text-[10px] text-stone-300">({listing.reviewCount})</span>
          </div>
        </div>
      </div>

      {/* Content Body */}
      <div className="p-5 flex-1 flex flex-col justify-between">
        <div>
          {/* Locality */}
          <div className="flex items-center gap-1.5 text-xs font-semibold text-[#636363] mb-1.5">
            <MapPin className="w-3.5 h-3.5 text-[#E06D3B] shrink-0" />
            <span className="truncate">{listing.locality || listing.address}</span>
          </div>

          {/* Title */}
          <h3 className="text-base font-extrabold text-[#1A1A1A] line-clamp-1 mb-2 group-hover:text-[#0D4744] transition-colors">
            {listing.title}
          </h3>

          {/* Short Description */}
          <p className="text-xs text-[#636363] line-clamp-2 leading-relaxed mb-4">
            {listing.description}
          </p>

          {/* Amenities Grid Chips */}
          <div className="grid grid-cols-2 gap-2 mb-4">
            {hasMeals && (
              <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[#2E2E2E] bg-[#FAF8F3] p-1.5 rounded-lg border border-[#E8E4DC]">
                <Utensils className="w-3.5 h-3.5 text-[#E06D3B]" />
                <span className="truncate">Food Included</span>
              </div>
            )}
            {hasWifi && (
              <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[#2E2E2E] bg-[#FAF8F3] p-1.5 rounded-lg border border-[#E8E4DC]">
                <Wifi className="w-3.5 h-3.5 text-[#0D4744]" />
                <span className="truncate">High-Speed WiFi</span>
              </div>
            )}
            {hasAc && (
              <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[#2E2E2E] bg-[#FAF8F3] p-1.5 rounded-lg border border-[#E8E4DC]">
                <Wind className="w-3.5 h-3.5 text-[#0D4744]" />
                <span className="truncate">Air Conditioned</span>
              </div>
            )}
            {hasBackup && (
              <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[#2E2E2E] bg-[#FAF8F3] p-1.5 rounded-lg border border-[#E8E4DC]">
                <Zap className="w-3.5 h-3.5 text-amber-600" />
                <span className="truncate">Power Backup</span>
              </div>
            )}
          </div>
        </div>

        {/* Card Footer Actions */}
        <div className="pt-4 border-t border-[#E8E4DC] flex items-center justify-between gap-2">
          <button
            onClick={() => onViewDetails?.(listing)}
            className="flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 rounded-xl bg-[#0D4744] hover:bg-[#093533] text-white text-xs font-bold shadow-sm transition active:scale-98"
          >
            <Eye className="w-3.5 h-3.5" />
            <span>View Details</span>
          </button>

          <button
            onClick={() => onToggleCompare?.(listing)}
            className={`px-3 py-2.5 rounded-xl text-xs font-bold border transition flex items-center gap-1.5 ${
              isCompared
                ? 'bg-[#E06D3B] text-white border-[#E06D3B]'
                : 'bg-white text-[#1A1A1A] border-[#E8E4DC] hover:border-[#0D4744] hover:bg-[#FAF8F3]'
            }`}
            title="Compare side-by-side"
          >
            <Scale className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">{isCompared ? 'Comparing' : 'Compare'}</span>
          </button>

          <a
            href={`https://wa.me/?text=Hi,%20I%20am%20interested%20in%20visiting%20${encodeURIComponent(listing.title)}%20via%20UrbanMate`}
            target="_blank"
            rel="noreferrer"
            className="p-2.5 rounded-xl border border-[#E8E4DC] bg-white text-emerald-700 hover:bg-emerald-50 transition"
            title="WhatsApp Warden / Manager"
          >
            <Phone className="w-3.5 h-3.5" />
          </a>
        </div>
      </div>
    </SpatialCard>
  );
}
