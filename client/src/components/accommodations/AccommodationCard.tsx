'use client';

import React from 'react';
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
  SlidersHorizontal,
  Clock,
  Sparkles,
  Zap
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
            <Wifi className="w-2.5 h-2.5 text-skyBrand-500" /> Gigabit WiFi
          </span>
        );
      case Amenity.AC:
        return (
          <span key={amenity} className="inline-flex items-center gap-1 text-[10px] font-semibold text-navyText-600 bg-skyBrand-50 px-2 py-0.5 rounded-md border border-skyBrand-100">
            <Wind className="w-2.5 h-2.5 text-skyBrand-500" /> Inverter AC
          </span>
        );
      case Amenity.FOOD_INCLUDED:
        return (
          <span key={amenity} className="inline-flex items-center gap-1 text-[10px] font-semibold text-navyText-600 bg-skyBrand-50 px-2 py-0.5 rounded-md border border-skyBrand-100">
            <Utensils className="w-2.5 h-2.5 text-skyBrand-500" /> Chef Mess
          </span>
        );
      case Amenity.ATTACHED_WASHROOM:
        return (
          <span key={amenity} className="inline-flex items-center gap-1 text-[10px] font-semibold text-navyText-600 bg-skyBrand-50 px-2 py-0.5 rounded-md border border-skyBrand-100">
            <Check className="w-2.5 h-2.5 text-skyBrand-500" /> Attached Bath
          </span>
        );
      default:
        return null;
    }
  };

  const getGenderBadge = (gender: TargetGender) => {
    switch (gender) {
      case TargetGender.BOYS:
        return <span className="px-2 py-0.5 rounded-md text-[9px] font-bold uppercase bg-blue-50 text-blue-700 border border-blue-200">Boys Manor</span>;
      case TargetGender.GIRLS:
        return <span className="px-2 py-0.5 rounded-md text-[9px] font-bold uppercase bg-roseBrand-50 text-roseBrand-600 border border-roseBrand-200">Girls Sanctuary</span>;
      default:
        return <span className="px-2 py-0.5 rounded-md text-[9px] font-bold uppercase bg-lavenderBrand-50 text-lavenderBrand-600 border border-lavenderBrand-200">Co-Living Hub</span>;
    }
  };

  const startingPrice = listing.pricing?.tripleOccupancyPrice ||
    listing.pricing?.doubleOccupancyPrice ||
    listing.pricing?.singleOccupancyPrice ||
    8500;

  // Extract walk time or display standard campus proximity
  const walkTime = listing.locality?.toLowerCase().includes('sg palya') 
    ? '3 min walk to Gate 2' 
    : listing.locality?.toLowerCase().includes('tavarekere')
    ? '6 min walk to Gate 1'
    : '8 min to Campus';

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
        <div className="absolute top-2.5 left-2.5 flex items-center gap-1.5 flex-wrap">
          {getGenderBadge(listing.targetGender)}
          {listing.isVerified && (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[9px] font-bold bg-white/95 text-emerald-600 backdrop-blur-md border border-emerald-100 shadow-xs">
              <ShieldCheck className="w-2.5 h-2.5 text-emerald-500" /> Vetted Stay
            </span>
          )}
        </div>

        {/* Top Right Floating Controls */}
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
              title={isComparing ? 'Remove from comparison' : 'Compare residence'}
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
              <Bookmark className={`w-3 h-3 ${isSaved ? 'fill-current text-white' : 'text-navyText-600'}`} />
            </button>
          )}
        </div>

        {/* Proximity / Walk Pill */}
        <div className="absolute bottom-2.5 left-2.5 bg-black/60 backdrop-blur-md text-white px-2 py-0.5 rounded-md text-[10px] font-semibold flex items-center gap-1">
          <Clock className="w-2.5 h-2.5 text-skyBrand-300" />
          <span>{walkTime}</span>
        </div>

        {/* Quick Vacancy Chip */}
        <div className="absolute bottom-2.5 right-2.5 bg-emerald-500/90 backdrop-blur-md text-white px-2 py-0.5 rounded-md text-[9px] font-bold flex items-center gap-1">
          <Zap className="w-2.5 h-2.5" />
          <span>Verified Beds</span>
        </div>
      </div>

      {/* Content Body */}
      <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
        <div className="space-y-1.5">
          {/* Title and Rating */}
          <div className="flex items-start justify-between gap-2">
            <h3 
              onClick={() => onSelect && onSelect(listing)}
              className="font-heading font-bold text-sm text-navyText hover:text-skyBrand-600 transition-colors line-clamp-1 cursor-pointer"
              title={listing.title}
            >
              {listing.title}
            </h3>
            <div className="flex items-center gap-1 bg-amber-50 px-1.5 py-0.5 rounded text-[10px] font-extrabold text-amber-700 shrink-0 border border-amber-200">
              <Star className="w-2.5 h-2.5 fill-amber-400 text-amber-400" />
              <span>{listing.averageRating || 4.8}</span>
            </div>
          </div>

          {/* Location line */}
          <p className="text-xs text-navyText-400 flex items-center gap-1 font-medium truncate">
            <MapPin className="w-3 h-3 text-skyBrand-500 shrink-0" />
            <span className="truncate">{listing.locality || 'SG Palya, Bengaluru'}</span>
          </p>

          {/* Amenity Chips Row */}
          <div className="flex flex-wrap items-center gap-1 pt-1">
            {listing.amenities?.slice(0, 3).map((amenity) => renderAmenity(amenity))}
            {listing.amenities && listing.amenities.length > 3 && (
              <span className="text-[9px] font-bold text-navyText-400 bg-skyBrand-50/50 px-1.5 py-0.5 rounded border border-skyBrand-100">
                +{listing.amenities.length - 3} more
              </span>
            )}
          </div>
        </div>

        {/* Pricing & Footer Actions */}
        <div className="pt-2 border-t border-skyBrand-50 flex items-center justify-between gap-2">
          <div>
            <div className="flex items-baseline gap-1">
              <span className="font-heading text-sm sm:text-base font-extrabold text-navyText">
                ₹{startingPrice.toLocaleString('en-IN')}
              </span>
              <span className="text-[10px] text-navyText-400 font-medium">/mo</span>
            </div>
            <p className="text-[9px] text-emerald-600 font-bold">Zero Brokerage</p>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center gap-1.5">
            <a
              href={`https://wa.me/919876501234?text=${encodeURIComponent(
                `Hi UrbanMate, I am interested in inquiring about ${listing.title} located at ${listing.locality}. Is a bed currently available?`
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="h-8 px-2.5 bg-emerald-500 hover:bg-emerald-600 text-white rounded-lg text-xs font-bold flex items-center gap-1 transition-colors shadow-xs"
              title="Chat with property concierge on WhatsApp"
            >
              <MessageCircle className="w-3 h-3" />
              <span className="hidden sm:inline">WhatsApp</span>
            </a>

            <button
              onClick={() => onSelect && onSelect(listing)}
              className="h-8 px-2.5 bg-skyBrand-50 hover:bg-skyBrand-100 text-skyBrand-700 border border-skyBrand-100 rounded-lg text-xs font-bold flex items-center gap-1 transition-colors"
              title="View room configurations and photos"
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
