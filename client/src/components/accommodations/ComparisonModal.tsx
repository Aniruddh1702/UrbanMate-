'use client';

import React from 'react';
import { AccommodationListingDTO, Amenity } from '@urbanmate/shared';
import { Crown, X, Check, Minus, MapPin, Scale } from 'lucide-react';

interface ComparisonModalProps {
  isOpen: boolean;
  onClose: () => void;
  listings: AccommodationListingDTO[];
  onRemoveListing: (listingId: string) => void;
  onContactListing?: (listing: AccommodationListingDTO) => void;
}

export default function ComparisonModal({
  isOpen,
  onClose,
  listings,
  onRemoveListing,
  onContactListing,
}: ComparisonModalProps) {
  if (!isOpen || listings.length === 0) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs font-sans text-xs">
      <div className="relative w-full max-w-6xl max-h-[90vh] bg-white border border-gold-DEFAULT/40 shadow-2xl flex flex-col overflow-hidden rounded-sm">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 bg-oxford-DEFAULT text-white">
          <div className="flex items-center gap-2.5">
            <Scale className="w-5 h-5 text-gold-DEFAULT" />
            <div>
              <h2 className="text-base font-serif font-bold text-white tracking-wide">
                The Sovereign Comparison Salon ({listings.length} Estates)
              </h2>
              <span className="text-[10px] font-serif-italic text-gold-200">
                Side-by-side collegiate evaluation for university scholars
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 border border-gold-DEFAULT/30 bg-white/10 text-white hover:bg-white/20 rounded-sm"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Scrollable Comparison Content */}
        <div className="flex-1 overflow-x-auto overflow-y-auto p-6 font-serif text-xs bg-parchment-50">
          <div className="min-w-[700px]">
            {/* Cards Header Row */}
            <div className="grid grid-cols-5 gap-4 pb-4 border-b border-gold-DEFAULT/25">
              <div className="flex flex-col justify-end text-xs font-display text-stone-500 pb-2">
                ESTATE SPECIFICATION
              </div>
              {listings.map((item) => (
                <div key={item.id} className="relative border border-gold-DEFAULT/25 bg-white p-3.5 flex flex-col justify-between rounded-sm shadow-xs">
                  <button
                    type="button"
                    onClick={() => onRemoveListing(item.id)}
                    className="absolute top-2 right-2 p-1 bg-stone-100 border border-stone-300 hover:border-rose-400 text-stone-600 hover:text-rose-600 rounded-sm"
                    title="Remove"
                  >
                    <X className="w-3 h-3" />
                  </button>
                  <div className="h-28 w-full overflow-hidden mb-2 bg-stone-100 border border-stone-200 rounded-sm">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={item.images?.[0]?.url || 'https://images.unsplash.com/photo-1555854877-bab0e564b8d5?auto=format&fit=crop&w=600&q=80'}
                      alt={item.title}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <h4 className="font-serif font-bold text-sm text-oxford-DEFAULT line-clamp-1">{item.title}</h4>
                  <p className="text-[11px] font-serif-italic text-stone-500 flex items-center gap-1 my-1">
                    <MapPin className="w-3 h-3 text-gold-DEFAULT" /> {item.locality}
                  </p>
                  <button
                    type="button"
                    onClick={() => onContactListing?.(item)}
                    className="w-full py-1.5 px-2 btn-oxford text-[10px] uppercase font-display rounded-sm mt-2"
                  >
                    CONCIERGE DISPATCH
                  </button>
                </div>
              ))}
            </div>

            {/* Pricing Section */}
            <div className="py-4 border-b border-gold-DEFAULT/20">
              <div className="text-[10px] font-display text-oxford-DEFAULT font-bold uppercase tracking-wider mb-2">01. RENTAL TARIFF SCHEDULE</div>
              <div className="grid grid-cols-5 gap-4 py-2 border-b border-gold-DEFAULT/10 text-stone-800">
                <span className="font-display text-stone-500 text-[11px]">Single Suite</span>
                {listings.map((l) => (
                  <span key={l.id} className="font-tabular font-bold text-oxford-DEFAULT text-sm">
                    {l.pricing?.singleOccupancyPrice ? `₹${l.pricing.singleOccupancyPrice.toLocaleString('en-IN')}` : 'N/A'}
                  </span>
                ))}
              </div>
              <div className="grid grid-cols-5 gap-4 py-2 border-b border-gold-DEFAULT/10 text-stone-800">
                <span className="font-display text-stone-500 text-[11px]">Premier Double</span>
                {listings.map((l) => (
                  <span key={l.id} className="font-tabular font-bold text-gold-600 text-sm">
                    {l.pricing?.doubleOccupancyPrice ? `₹${l.pricing.doubleOccupancyPrice.toLocaleString('en-IN')}` : 'N/A'}
                  </span>
                ))}
              </div>
              <div className="grid grid-cols-5 gap-4 py-2 text-stone-800">
                <span className="font-display text-stone-500 text-[11px]">Deposit / Lock-in</span>
                {listings.map((l) => (
                  <span key={l.id} className="text-xs text-stone-600">
                    ₹{l.pricing?.securityDeposit?.toLocaleString('en-IN') || '10,000'} / {l.pricing?.noticePeriodDays || 30} days
                  </span>
                ))}
              </div>
            </div>

            {/* Inclusions */}
            <div className="py-4">
              <div className="text-[10px] font-display text-oxford-DEFAULT font-bold uppercase tracking-wider mb-2">02. VERIFIED INCLUSIONS</div>
              {[
                { label: 'Chef Curated Dining', key: Amenity.FOOD_INCLUDED },
                { label: 'High-speed Fiber Wi-Fi', key: Amenity.WIFI },
                { label: 'Full Climate Control (AC)', key: Amenity.AC },
                { label: '24/7 Power Reserve Generator', key: Amenity.POWER_BACKUP },
                { label: 'Valet Laundry Service', key: Amenity.LAUNDRY },
              ].map((amenity) => (
                <div key={amenity.key} className="grid grid-cols-5 gap-4 py-2 border-b border-gold-DEFAULT/10 text-stone-800">
                  <span className="text-stone-500">{amenity.label}</span>
                  {listings.map((l) => (
                    <span key={l.id}>
                      {l.amenities?.includes(amenity.key) ? (
                        <Check className="w-4 h-4 text-emerald-700 font-bold" />
                      ) : (
                        <Minus className="w-4 h-4 text-stone-300" />
                      )}
                    </span>
                  ))}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
