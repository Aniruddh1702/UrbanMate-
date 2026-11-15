'use client';

import React, { useState } from 'react';
import { 
  ShieldCheck, 
  MapPin, 
  Star, 
  Wifi, 
  Wind, 
  Utensils, 
  Check, 
  Bookmark, 
  MessageCircle, 
  Eye, 
  SlidersHorizontal 
} from 'lucide-react';
import { AccommodationListingDTO, Amenity, TargetGender } from '@urbanmate/shared';

interface AccommodationCardProps {
  listing: AccommodationListingDTO;
  isSaved?: boolean;
  onToggleSave?: (listingId: string) => void;
  onSelect?: (listing: AccommodationListingDTO) => void;
  onCompareToggle?: (listing: AccommodationListingDTO) => void;
  isComparing?: boolean;
}

export default function AccommodationCard({
  listing,
  isSaved = false,
  onToggleSave,
  onSelect,
  onCompareToggle,
  isComparing = false,
}: AccommodationCardProps) {
  const images = listing.images?.length > 0
    ? listing.images
    : [{ url: 'https://images.unsplash.com/photo-1555854877-bab0e564b8d5?auto=format&fit=crop&w=600&q=80', isVerified: true }];

  const currentImage = images[0];

  const renderAmenity = (amenity: Amenity) => {
    switch (amenity) {
      case Amenity.WIFI:
        return (
          <span key={amenity} className="inline-flex items-center gap-1 text-[10px] font-semibold text-navyText-600 bg-skyBrand-50 px-2 py-0.5 rounded-md border border-skyBrand-100">
            <Wifi className="w-2.5 h-2.5 text-skyBrand-500" /> WiFi
          </span>
        );
      case Amenity.AC:
        return (
          <span key={amenity} className="inline-flex items-center gap-1 text-[10px] font-semibold text-navyText-600 bg-skyBrand-50 px-2 py-0.5 rounded-md border border-skyBrand-100">
            <Wind className="w-2.5 h-2.5 text-skyBrand-500" /> AC
          </span>
        );
      case Amenity.FOOD_INCLUDED:
        return (
          <span key={amenity} className="inline-flex items-center gap-1 text-[10px] font-semibold text-navyText-600 bg-skyBrand-50 px-2 py-0.5 rounded-md border border-skyBrand-100">
            <Utensils className="w-2.5 h-2.5 text-skyBrand-500" /> Meals
          </span>
        );
      case Amenity.ATTACHED_WASHROOM:
        return (
          <span key={amenity} className="inline-flex items-center gap-1 text-[10px] font-semibold text-navyText-600 bg-skyBrand-50 px-2 py-0.5 rounded-md border border-skyBrand-100">
            <Check className="w-2.5 h-2.5 text-skyBrand-500" /> Bath
          </span>
        );
      default:
        return null;
    }
  };

  const getGenderBadge = (gender: TargetGender) => {
    switch (gender) {
      case TargetGender.BOYS:
        return <span className="px-2 py-0.5 rounded-md text-[9px] font-bold uppercase bg-blue-50 text-blue-700 border border-blue-200">Boys</span>;
      case TargetGender.GIRLS:
        return <span className="px-2 py-0.5 rounded-md text-[9px] font-bold uppercase bg-roseBrand-50 text-roseBrand-600 border border-roseBrand-200">Girls</span>;
      default:
        return <span className="px-2 py-0.5 rounded-md text-[9px] font-bold uppercase bg-lavenderBrand-50 text-lavenderBrand-600 border border-lavenderBrand-200">Co-Living</span>;
    }
  };

  const startingPrice = listing.pricing?.tripleOccupancyPrice ||
    listing.pricing?.doubleOccupancyPrice ||
    listing.pricing?.singleOccupancyPrice ||
    8500;

  return (
    <article className="group relative flex flex-col bg-white rounded-2xl border border-skyBrand-100 shadow-sm hover:shadow-sky-soft hover:border-skyBrand-300 transition-all duration-200 overflow-hidden">
      {/* Property Cover Image - Compact & Uniform */}
      <div className="relative h-36 sm:h-40 w-full overflow-hidden bg-skyBrand-50">
        <img
          src={currentImage.url}
          alt={listing.title}
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
        />

        {/* Top Badges */}
        <div className="absolute top-2.5 left-2.5 flex items-center gap-1.5">
          {getGenderBadge(listing.targetGender)}
          {listing.isVerified && (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[9px] font-bold bg-white/95 text-emerald-600 backdrop-blur-md border border-emerald-100 shadow-xs">
              <ShieldCheck className="w-2.5 h-2.5 text-emerald-500" /> Vetted
            </span>
          )}
        </div>

        {/* Top Right Quick Actions */}
        <div className="absolute top-2.5 right-2.5 flex items-center gap-1">
          {onCompareToggle && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                onCompareToggle(listing);
              }}
              className={`w-7 h-7 rounded-lg backdrop-blur-md flex items-center justify-center transition-all ${
                isComparing
                  ? 'bg-skyBrand-500 text-white'
                  : 'bg-white/90 text-navyText-700 hover:bg-white hover:text-skyBrand-500 shadow-xs'
              }`}
              title={isComparing ? 'Remove from comparison' : 'Compare stay'}
            >
              <SlidersHorizontal className="w-3 h-3" />
            </button>
          )}

          {onToggleSave && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                onToggleSave(listing.id);
              }}
              className={`w-7 h-7 rounded-lg backdrop-blur-md flex items-center justify-center transition-all ${
                isSaved
                  ? 'bg-skyBrand-500 text-white'
                  : 'bg-white/90 text-navyText-700 hover:bg-white hover:text-skyBrand-500 shadow-xs'
              }`}
              title={isSaved ? 'Remove bookmark' : 'Save bookmark'}
            >
              <Bookmark className={`w-3 h-3 ${isSaved ? 'fill-current' : ''}`} />
            </button>
          )}
        </div>
      </div>

      {/* Property Details Content - Compact & Clean */}
      <div className="flex flex-col flex-1 p-3.5 sm:p-4">
        {/* Locality & Rating Row */}
        <div className="flex items-center justify-between gap-1 mb-1 text-[11px]">
          <div className="flex items-center gap-1 text-navyText-500 font-medium truncate">
            <MapPin className="w-3 h-3 text-skyBrand-500 flex-shrink-0" />
            <span className="truncate">{listing.locality || 'SG Palya, Bengaluru'}</span>
          </div>
          <div className="flex items-center gap-0.5 font-bold text-navyText flex-shrink-0">
            <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
            <span>{listing.averageRating ? listing.averageRating.toFixed(1) : '4.9'}</span>
          </div>
        </div>

        {/* Title */}
        <h3 className="font-heading text-sm font-bold text-navyText leading-tight truncate mb-1" title={listing.title}>
          {listing.title}
        </h3>

        {/* Description */}
        <p className="text-[11px] text-navyText-400 line-clamp-1 leading-snug mb-2 font-normal">
          {listing.description || 'Verified student accommodation with mess, wifi & security.'}
        </p>

        {/* Amenity tags */}
        <div className="flex flex-wrap gap-1 mb-3">
          {listing.amenities?.slice(0, 3).map(renderAmenity)}
        </div>

        {/* Pricing & Footer Actions - Unified Heights */}
        <div className="mt-auto pt-2.5 border-t border-skyBrand-50 flex items-center justify-between">
          <div>
            <span className="text-[9px] uppercase font-bold text-navyText-400 block tracking-tight">
              Starts from
            </span>
            <div className="flex items-baseline gap-0.5">
              <span className="font-heading text-base font-extrabold text-navyText">
                ₹{startingPrice.toLocaleString('en-IN')}
              </span>
              <span className="text-[10px] text-navyText-400 font-medium">/mo</span>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <a
              href={`https://wa.me/919876543210?text=Hello%2C%20inquiry%20regarding%20${encodeURIComponent(listing.title)}%20via%20UrbanMate.`}
              target="_blank"
              rel="noopener noreferrer"
              className="w-8 h-8 rounded-lg border border-skyBrand-100 text-emerald-600 hover:bg-emerald-50 hover:border-emerald-200 flex items-center justify-center transition-colors shadow-xs"
              title="Chat with Warden on WhatsApp"
            >
              <MessageCircle className="w-3.5 h-3.5" />
            </a>

            <button
              onClick={() => onSelect?.(listing)}
              className="h-8 px-3 rounded-lg bg-skyBrand-500 text-white text-xs font-bold hover:bg-skyBrand-600 flex items-center gap-1 transition-all shadow-xs"
            >
              <Eye className="w-3 h-3" />
              <span>Details</span>
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}
