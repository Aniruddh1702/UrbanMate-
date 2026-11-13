'use client';

import React from 'react';
import { AccommodationListingDTO, Amenity } from '@urbanmate/shared';
import { X, Check, Minus, ShieldCheck, MapPin, PhoneCall, Scale } from 'lucide-react';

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
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 font-mono text-xs">
      <div className="relative w-full max-w-6xl max-h-[90vh] bg-surface-raised border border-surface-border shadow-panel flex flex-col overflow-hidden rounded-sm">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-3.5 bg-[#0C0E14] border-b border-surface-border">
          <div className="flex items-center gap-2">
            <Scale className="w-4 h-4 text-signal-amber" />
            <h2 className="text-sm font-semibold text-white tracking-wider uppercase font-mono">
              SIDE_BY_SIDE_COMPARISON_MATRIX ({listings.length} PROPERTIES)
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 border border-surface-border bg-[#090A0D] text-steel-400 hover:text-white"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Scrollable Comparison Content */}
        <div className="flex-1 overflow-x-auto overflow-y-auto p-6 font-mono text-xs">
          <div className="min-w-[700px]">
            {/* Cards Header Row */}
            <div className="grid grid-cols-5 gap-3 pb-4 border-b border-surface-border">
              <div className="flex flex-col justify-end text-[11px] text-steel-500 pb-2">
                PROPERTY SPECIFICATION
              </div>
              {listings.map((item) => (
                <div key={item.id} className="relative border border-surface-border bg-[#0C0E14] p-3 flex flex-col justify-between">
                  <button
                    type="button"
                    onClick={() => onRemoveListing(item.id)}
                    className="absolute top-2 right-2 p-1 bg-[#090A0D] border border-surface-border hover:border-signal-rose text-steel-400 hover:text-signal-rose"
                    title="Remove"
                  >
                    <X className="w-3 h-3" />
                  </button>
                  <div className="h-24 w-full overflow-hidden mb-2 bg-[#090A0D] border border-surface-border">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={item.images?.[0]?.url || 'https://images.unsplash.com/photo-1555854877-bab0e564b8d5?auto=format&fit=crop&w=600&q=80'}
                      alt={item.title}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <h4 className="font-semibold text-xs text-white line-clamp-1 font-sans">{item.title}</h4>
                  <p className="text-[10px] text-steel-400 flex items-center gap-1 my-1">
                    <MapPin className="w-3 h-3 text-signal-amber" /> {item.locality}
                  </p>
                  <button
                    type="button"
                    onClick={() => onContactListing?.(item)}
                    className="w-full py-1 px-2 bg-signal-amber text-obsidian-950 font-bold text-[10px] uppercase transition-colors"
                  >
                    DISPATCH_INQUIRY
                  </button>
                </div>
              ))}
            </div>

            {/* Pricing Section */}
            <div className="py-3 border-b border-surface-border">
              <div className="text-[10px] text-signal-amber font-semibold uppercase mb-2">01. RENTAL TARIFF SCHEDULE</div>
              <div className="grid grid-cols-5 gap-3 py-1.5 border-b border-surface-border/50 text-steel-300">
                <span className="text-steel-500">Single Sharing</span>
                {listings.map((l) => (
                  <span key={l.id} className="font-tabular font-semibold text-white">
                    {l.pricing?.singleOccupancyPrice ? `₹${l.pricing.singleOccupancyPrice.toLocaleString('en-IN')}` : 'N/A'}
                  </span>
                ))}
              </div>
              <div className="grid grid-cols-5 gap-3 py-1.5 border-b border-surface-border/50 text-steel-300">
                <span className="text-steel-500">Double Sharing</span>
                {listings.map((l) => (
                  <span key={l.id} className="font-tabular font-semibold text-signal-amber">
                    {l.pricing?.doubleOccupancyPrice ? `₹${l.pricing.doubleOccupancyPrice.toLocaleString('en-IN')}` : 'N/A'}
                  </span>
                ))}
              </div>
              <div className="grid grid-cols-5 gap-3 py-1.5 text-steel-300">
                <span className="text-steel-500">Deposit / Lock-in</span>
                {listings.map((l) => (
                  <span key={l.id} className="text-[11px] text-steel-300">
                    ₹{l.pricing?.securityDeposit?.toLocaleString('en-IN') || '10,000'} / {l.pricing?.noticePeriodDays || 30}d
                  </span>
                ))}
              </div>
            </div>

            {/* Inclusions */}
            <div className="py-3">
              <div className="text-[10px] text-signal-cyan font-semibold uppercase mb-2">02. AMENITIES VERIFICATION</div>
              {[
                { label: '3x Daily Meals', key: Amenity.FOOD_INCLUDED },
                { label: 'High-speed Wi-Fi', key: Amenity.WIFI },
                { label: 'Air Conditioning', key: Amenity.AC },
                { label: 'Power Backup (DG)', key: Amenity.POWER_BACKUP },
                { label: 'Laundry Facility', key: Amenity.LAUNDRY },
              ].map((amenity) => (
                <div key={amenity.key} className="grid grid-cols-5 gap-3 py-1.5 border-b border-surface-border/50 text-steel-300">
                  <span className="text-steel-500">{amenity.label}</span>
                  {listings.map((l) => (
                    <span key={l.id}>
                      {l.amenities?.includes(amenity.key) ? (
                        <Check className="w-4 h-4 text-signal-emerald" />
                      ) : (
                        <Minus className="w-4 h-4 text-steel-700" />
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
