'use client';

import React from 'react';
import Image from 'next/image';
import { 
  ShieldCheck, 
  MapPin, 
  Star, 
  Wifi, 
  Wind, 
  Utensils, 
  Check, 
  Bookmark, 
  ExternalLink,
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
  const [activeImgIndex, setActiveImgIndex] = React.useState(0);
  const images = listing.images?.length > 0
    ? listing.images
    : [{ url: 'https://images.unsplash.com/photo-1555854877-bab0e564b8d5?auto=format&fit=crop&w=800&q=80', isVerified: true, caption: 'Residence Exterior' }];

  const currentImage = images[activeImgIndex] || images[0];

  // Helper for amenity icons
  const renderAmenity = (amenity: Amenity) => {
    switch (amenity) {
      case Amenity.WIFI:
        return (
          <span key={amenity} className="inline-flex items-center gap-1 text-[11px] text-ink-600 bg-sand-200 px-2 py-0.5 rounded">
            <Wifi className="w-3 h-3 text-ink-500" /> High-speed WiFi
          </span>
        );
      case Amenity.AC:
        return (
          <span key={amenity} className="inline-flex items-center gap-1 text-[11px] text-ink-600 bg-sand-200 px-2 py-0.5 rounded">
            <Wind className="w-3 h-3 text-ink-500" /> Climate AC
          </span>
        );
      case Amenity.FOOD_INCLUDED:
        return (
          <span key={amenity} className="inline-flex items-center gap-1 text-[11px] text-ink-600 bg-sand-200 px-2 py-0.5 rounded">
            <Utensils className="w-3 h-3 text-ink-500" /> 3-Time Meals
          </span>
        );
      case Amenity.ATTACHED_WASHROOM:
        return (
          <span key={amenity} className="inline-flex items-center gap-1 text-[11px] text-ink-600 bg-sand-200 px-2 py-0.5 rounded">
            <Check className="w-3 h-3 text-ink-500" /> Attached Bath
          </span>
        );
      default:
        return null;
    }
  };

  const getGenderBadge = (gender: TargetGender) => {
    switch (gender) {
      case TargetGender.BOYS:
        return <span className="px-2 py-0.5 rounded text-[10px] font-semibold tracking-wider uppercase bg-blue-50 text-blue-700 border border-blue-200">Boys PG</span>;
      case TargetGender.GIRLS:
        return <span className="px-2 py-0.5 rounded text-[10px] font-semibold tracking-wider uppercase bg-pink-50 text-pink-700 border border-pink-200">Girls PG</span>;
      default:
        return <span className="px-2 py-0.5 rounded text-[10px] font-semibold tracking-wider uppercase bg-sand-200 text-ink-700 border border-sand-300">Co-Living</span>;
    }
  };

  const startingPrice = listing.pricing?.tripleOccupancyPrice ||
    listing.pricing?.doubleOccupancyPrice ||
    listing.pricing?.singleOccupancyPrice ||
    8500;

  return (
    <article className="editorial-card group relative flex flex-col overflow-hidden bg-white hover:border-sand-400">
      {/* Property Image Cover */}
      <div className="relative aspect-[16/10] w-full overflow-hidden bg-sand-200">
        <img
          src={currentImage.url}
          alt={listing.title}
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
        />

        {/* Top Badges */}
        <div className="absolute top-3 left-3 flex items-center gap-2">
          {getGenderBadge(listing.targetGender)}
          {listing.isVerified && (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-semibold bg-sage-50 text-sage-600 border border-sage-200">
              <ShieldCheck className="w-3 h-3 text-sage" /> Vetted Stay
            </span>
          )}
        </div>

        {/* Action Buttons Overlay */}
        <div className="absolute top-3 right-3 flex items-center gap-1.5">
          {onCompareToggle && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                onCompareToggle(listing);
              }}
              className={`p-1.5 rounded-md backdrop-blur-md transition-colors ${
                isComparing
                  ? 'bg-terracotta text-white shadow-sm'
                  : 'bg-white/80 text-ink-700 hover:bg-white'
              }`}
              title={isComparing ? 'Remove from compare' : 'Compare residence'}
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
              className={`p-1.5 rounded-md backdrop-blur-md transition-colors ${
                isSaved
                  ? 'bg-terracotta text-white'
                  : 'bg-white/80 text-ink-700 hover:bg-white'
              }`}
              title={isSaved ? 'Remove from bookmarks' : 'Save bookmark'}
            >
              <Bookmark className={`w-3.5 h-3.5 ${isSaved ? 'fill-current' : ''}`} />
            </button>
          )}
        </div>

        {/* Image dot indicators */}
        {images.length > 1 && (
          <div className="absolute bottom-2 left-1/2 -translate-x-1/2 flex items-center gap-1 px-2 py-1 bg-ink/40 backdrop-blur-sm rounded-full">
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

      {/* Property Details */}
      <div className="flex flex-col flex-1 p-4 sm:p-5">
        <div className="flex items-start justify-between gap-2 mb-1.5">
          <div className="flex items-center gap-1 text-xs text-ink-500 font-medium">
            <MapPin className="w-3.5 h-3.5 text-terracotta flex-shrink-0" />
            <span className="truncate max-w-[200px]">{listing.locality || 'Koramangala, Bengaluru'}</span>
          </div>
          <div className="flex items-center gap-1 text-xs font-semibold text-ink-800">
            <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
            <span>{listing.averageRating ? listing.averageRating.toFixed(1) : '4.8'}</span>
            <span className="text-ink-400 font-normal">({listing.reviewCount || 18})</span>
          </div>
        </div>

        <h3 className="font-serif text-lg font-bold text-ink leading-snug line-clamp-1 mb-1">
          {listing.title}
        </h3>

        <p className="text-xs text-ink-500 line-clamp-2 leading-relaxed mb-3">
          {listing.description || 'Premium student accommodation with hygienic mess, high-speed WiFi, biometric entry, and regular housekeeping.'}
        </p>

        {/* Amenity tags */}
        <div className="flex flex-wrap gap-1.5 mb-4">
          {listing.amenities?.slice(0, 3).map(renderAmenity)}
        </div>

        {/* Pricing & Footer Actions */}
        <div className="mt-auto pt-3 border-t border-sand-200 flex items-center justify-between">
          <div>
            <span className="text-[10px] text-ink-400 uppercase tracking-wider block font-semibold">
              From
            </span>
            <div className="flex items-baseline gap-1">
              <span className="text-lg font-bold text-ink font-serif">
                ₹{startingPrice.toLocaleString('en-IN')}
              </span>
              <span className="text-[11px] text-ink-500">/mo</span>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            {/* Direct WhatsApp Warden dispatch */}
            <a
              href={`https://wa.me/919876543210?text=Hello%2C%20I%20am%20interested%20in%20inspecting%20${encodeURIComponent(listing.title)}%20via%20UrbanMate.`}
              target="_blank"
              rel="noopener noreferrer"
              className="p-2 rounded-lg border border-sand-300 text-sage-600 hover:bg-sage-50 hover:border-sage-300 transition-colors"
              title="Chat with Warden / Host on WhatsApp"
            >
              <MessageCircle className="w-4 h-4" />
            </a>

            {/* View Full Dossier */}
            <button
              onClick={() => onSelect?.(listing)}
              className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-ink text-sand-100 text-xs font-medium hover:bg-terracotta transition-colors shadow-sm"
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
