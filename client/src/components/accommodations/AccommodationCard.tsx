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
  const [activeImgIndex, setActiveImgIndex] = useState(0);

  const images = listing.images?.length > 0
    ? listing.images
    : [{ url: 'https://images.unsplash.com/photo-1555854877-bab0e564b8d5?auto=format&fit=crop&w=800&q=80', isVerified: true }];

  const currentImage = images[activeImgIndex] || images[0];

  const renderAmenity = (amenity: Amenity) => {
    switch (amenity) {
      case Amenity.WIFI:
        return (
          <span key={amenity} className="inline-flex items-center gap-1 text-[11px] font-semibold text-navyText-600 bg-skyBrand-50 px-2 py-0.5 rounded-lg border border-skyBrand-100">
            <Wifi className="w-3 h-3 text-skyBrand-500" /> WiFi
          </span>
        );
      case Amenity.AC:
        return (
          <span key={amenity} className="inline-flex items-center gap-1 text-[11px] font-semibold text-navyText-600 bg-skyBrand-50 px-2 py-0.5 rounded-lg border border-skyBrand-100">
            <Wind className="w-3 h-3 text-skyBrand-500" /> AC
          </span>
        );
      case Amenity.FOOD_INCLUDED:
        return (
          <span key={amenity} className="inline-flex items-center gap-1 text-[11px] font-semibold text-navyText-600 bg-skyBrand-50 px-2 py-0.5 rounded-lg border border-skyBrand-100">
            <Utensils className="w-3 h-3 text-skyBrand-500" /> Meals
          </span>
        );
      case Amenity.ATTACHED_WASHROOM:
        return (
          <span key={amenity} className="inline-flex items-center gap-1 text-[11px] font-semibold text-navyText-600 bg-skyBrand-50 px-2 py-0.5 rounded-lg border border-skyBrand-100">
            <Check className="w-3 h-3 text-skyBrand-500" /> Bath
          </span>
        );
      default:
        return null;
    }
  };

  const getGenderBadge = (gender: TargetGender) => {
    switch (gender) {
      case TargetGender.BOYS:
        return <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase bg-blue-50 text-blue-700 border border-blue-200">Boys</span>;
      case TargetGender.GIRLS:
        return <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase bg-roseBrand-50 text-roseBrand-500 border border-roseBrand-200">Girls</span>;
      default:
        return <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase bg-lavenderBrand-50 text-lavenderBrand-600 border border-lavenderBrand-200">Co-Living</span>;
    }
  };

  const startingPrice = listing.pricing?.tripleOccupancyPrice ||
    listing.pricing?.doubleOccupancyPrice ||
    listing.pricing?.singleOccupancyPrice ||
    8500;

  return (
    <article className="serko-surface group relative flex flex-col overflow-hidden bg-white hover:border-skyBrand-200">
      {/* Property Cover Image */}
      <div className="relative aspect-[16/10] w-full overflow-hidden bg-skyBrand-50 rounded-t-[26px]">
        <img
          src={currentImage.url}
          alt={listing.title}
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
        />

        {/* Top Badges */}
        <div className="absolute top-3 left-3 flex items-center gap-2">
          {getGenderBadge(listing.targetGender)}
          {listing.isVerified && (
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-white/95 text-emerald-600 backdrop-blur-md border border-emerald-100 shadow-sm">
              <ShieldCheck className="w-3 h-3 text-emerald-500" /> Vetted
            </span>
          )}
        </div>

        {/* Top Right Action Overlays */}
        <div className="absolute top-3 right-3 flex items-center gap-1.5">
          {onCompareToggle && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                onCompareToggle(listing);
              }}
              className={`p-2 rounded-xl backdrop-blur-md transition-all shadow-sm ${
                isComparing
                  ? 'bg-skyBrand-500 text-white'
                  : 'bg-white/90 text-navyText-700 hover:bg-white hover:text-skyBrand-500'
              }`}
              title={isComparing ? 'Remove from comparison' : 'Compare residence'}
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
            </button>
          )}

          {onToggleSave && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                onToggleSave(listing.id);
              }}
              className={`p-2 rounded-xl backdrop-blur-md transition-all shadow-sm ${
                isSaved
                  ? 'bg-skyBrand-500 text-white'
                  : 'bg-white/90 text-navyText-700 hover:bg-white hover:text-skyBrand-500'
              }`}
              title={isSaved ? 'Remove bookmark' : 'Save bookmark'}
            >
              <Bookmark className={`w-3.5 h-3.5 ${isSaved ? 'fill-current' : ''}`} />
            </button>
          )}
        </div>

        {/* Image dot indicators */}
        {images.length > 1 && (
          <div className="absolute bottom-2 left-1/2 -translate-x-1/2 flex items-center gap-1 px-2.5 py-1 bg-navyText/50 backdrop-blur-md rounded-full">
            {images.map((_, idx) => (
              <button
                key={idx}
                onClick={(e) => {
                  e.stopPropagation();
                  setActiveImgIndex(idx);
                }}
                className={`w-1.5 h-1.5 rounded-full transition-all ${
                  idx === activeImgIndex ? 'bg-white w-3' : 'bg-white/50'
                }`}
              />
            ))}
          </div>
        )}
      </div>

      {/* Property Details Content */}
      <div className="flex flex-col flex-1 p-5">
        <div className="flex items-start justify-between gap-2 mb-1.5">
          <div className="flex items-center gap-1 text-xs text-navyText-500 font-semibold">
            <MapPin className="w-3.5 h-3.5 text-skyBrand-500 flex-shrink-0" />
            <span className="truncate max-w-[200px]">{listing.locality || 'SG Palya, Bengaluru'}</span>
          </div>
          <div className="flex items-center gap-1 text-xs font-bold text-navyText">
            <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
            <span>{listing.averageRating ? listing.averageRating.toFixed(1) : '4.9'}</span>
            <span className="text-navyText-400 font-normal">({listing.reviewCount || 28})</span>
          </div>
        </div>

        <h3 className="font-heading text-lg font-bold text-navyText leading-snug line-clamp-1 mb-1">
          {listing.title}
        </h3>

        <p className="text-xs text-navyText-500 line-clamp-2 leading-relaxed mb-3">
          {listing.description || 'Verified student accommodation with hygienic mess, biometric security, and fast fiber WiFi.'}
        </p>

        {/* Amenity tags */}
        <div className="flex flex-wrap gap-1.5 mb-4">
          {listing.amenities?.slice(0, 3).map(renderAmenity)}
        </div>

        {/* Pricing & Footer Actions */}
        <div className="mt-auto pt-3 border-t border-skyBrand-50 flex items-center justify-between">
          <div>
            <span className="text-[10px] text-navyText-400 uppercase tracking-wider block font-bold">
              Starting from
            </span>
            <div className="flex items-baseline gap-1">
              <span className="font-heading text-lg font-extrabold text-navyText">
                ₹{startingPrice.toLocaleString('en-IN')}
              </span>
              <span className="text-[11px] text-navyText-500 font-medium">/mo</span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <a
              href={`https://wa.me/919876543210?text=Hello%2C%20inquiry%20regarding%20${encodeURIComponent(listing.title)}%20via%20UrbanMate.`}
              target="_blank"
              rel="noopener noreferrer"
              className="p-2.5 rounded-2xl border border-skyBrand-100 text-emerald-600 hover:bg-emerald-50 hover:border-emerald-200 transition-colors shadow-sm"
              title="Chat with Warden on WhatsApp"
            >
              <MessageCircle className="w-4 h-4" />
            </a>

            <button
              onClick={() => onSelect?.(listing)}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-2xl bg-skyBrand-500 text-white text-xs font-bold hover:bg-skyBrand-600 transition-colors shadow-sm"
            >
              <Eye className="w-3.5 h-3.5" />
              <span>Details</span>
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}
