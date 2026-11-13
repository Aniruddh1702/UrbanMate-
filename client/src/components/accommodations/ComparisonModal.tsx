'use client';

import React from 'react';
import { AccommodationListingDTO, Amenity } from '@urbanmate/shared';
import { X, Check, Minus, ShieldCheck, MapPin, PhoneCall } from 'lucide-react';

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
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fadeIn">
      <div className="relative w-full max-w-6xl max-h-[90vh] bg-[#FBF9F5] border border-[#E9E3D5] rounded-2xl shadow-2xl flex flex-col overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 bg-white border-b border-[#E9E3D5]">
          <div>
            <h2 className="text-xl font-extrabold text-[#1A1A1A]">
              Side-by-Side Accommodation Comparison
            </h2>
            <p className="text-xs text-stone-500">
              Comparing {listings.length} verified student residence{listings.length > 1 ? 's' : ''} (up to 4)
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-stone-500 hover:text-[#1A1A1A] hover:bg-stone-100 rounded-full transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Comparison Content */}
        <div className="flex-1 overflow-x-auto overflow-y-auto p-6">
          <div className="min-w-[700px]">
            {/* Cards Header Row */}
            <div className="grid grid-cols-5 gap-4 pb-6 border-b border-[#E9E3D5]">
              <div className="flex flex-col justify-end text-sm font-semibold text-stone-500 pb-2">
                Property Overview
              </div>
              {listings.map((item) => (
                <div key={item.id} className="relative bg-white border border-[#E9E3D5] rounded-xl p-3 shadow-sm flex flex-col justify-between">
                  <button
                    onClick={() => onRemoveListing(item.id)}
                    className="absolute top-2 right-2 p-1 bg-stone-100 hover:bg-stone-200 text-stone-600 rounded-full z-10"
                    title="Remove"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                  <div className="h-28 w-full rounded-lg overflow-hidden mb-2 bg-stone-200">
                    <img
                      src={item.images?.[0]?.url || 'https://images.unsplash.com/photo-1555854877-bab0e564b8d5?auto=format&fit=crop&w=600&q=80'}
                      alt={item.title}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <h4 className="font-bold text-sm text-[#1A1A1A] line-clamp-1">{item.title}</h4>
                  <p className="text-xs text-stone-500 flex items-center gap-1 mb-2">
                    <MapPin className="w-3 h-3 text-[#E06D3B]" /> {item.locality}
                  </p>
                  <button
                    onClick={() => onContactListing?.(item)}
                    className="w-full py-1.5 px-2 bg-[#0D4744] hover:bg-[#093533] text-white text-xs font-semibold rounded-lg flex items-center justify-center gap-1 shadow-sm transition-colors"
                  >
                    <PhoneCall className="w-3 h-3" /> Contact Owner
                  </button>
                </div>
              ))}
              {/* Fill remaining slots up to 4 */}
              {Array.from({ length: 4 - listings.length }).map((_, idx) => (
                <div key={`empty-${idx}`} className="border-2 border-dashed border-[#E9E3D5] rounded-xl p-4 flex flex-col items-center justify-center text-center text-stone-400 text-xs">
                  <span>+ Empty Slot</span>
                  <span className="text-[10px] mt-1">Select another listing to compare</span>
                </div>
              ))}
            </div>

            {/* Pricing Section */}
            <div className="py-4 border-b border-[#E9E3D5]">
              <div className="grid grid-cols-5 gap-4 py-2 text-xs">
                <span className="font-bold text-[#1A1A1A] uppercase tracking-wider text-[11px]">Monthly Rent</span>
              </div>
              <div className="grid grid-cols-5 gap-4 py-1.5 text-xs text-stone-700 bg-white/50 rounded-lg">
                <span className="font-medium text-stone-600 pl-2">Single Room</span>
                {listings.map((l) => (
                  <span key={l.id} className="font-semibold text-[#1A1A1A]">
                    {l.pricing?.singleOccupancyPrice ? `₹${l.pricing.singleOccupancyPrice.toLocaleString('en-IN')}` : 'Not available'}
                  </span>
                ))}
              </div>
              <div className="grid grid-cols-5 gap-4 py-1.5 text-xs text-stone-700">
                <span className="font-medium text-stone-600 pl-2">Double Sharing</span>
                {listings.map((l) => (
                  <span key={l.id} className="font-semibold text-[#1A1A1A]">
                    {l.pricing?.doubleOccupancyPrice ? `₹${l.pricing.doubleOccupancyPrice.toLocaleString('en-IN')}` : 'Not available'}
                  </span>
                ))}
              </div>
              <div className="grid grid-cols-5 gap-4 py-1.5 text-xs text-stone-700 bg-white/50 rounded-lg">
                <span className="font-medium text-stone-600 pl-2">Triple Sharing</span>
                {listings.map((l) => (
                  <span key={l.id} className="font-semibold text-[#1A1A1A]">
                    {l.pricing?.tripleOccupancyPrice ? `₹${l.pricing.tripleOccupancyPrice.toLocaleString('en-IN')}` : 'Not available'}
                  </span>
                ))}
              </div>
              <div className="grid grid-cols-5 gap-4 py-1.5 text-xs text-stone-700">
                <span className="font-medium text-stone-600 pl-2">Security Deposit</span>
                {listings.map((l) => (
                  <span key={l.id} className="font-semibold text-stone-800">
                    {l.pricing?.securityDeposit ? `₹${l.pricing.securityDeposit.toLocaleString('en-IN')}` : '1 Month Rent'}
                  </span>
                ))}
              </div>
              <div className="grid grid-cols-5 gap-4 py-1.5 text-xs text-stone-700 bg-white/50 rounded-lg">
                <span className="font-medium text-stone-600 pl-2">Notice Period</span>
                {listings.map((l) => (
                  <span key={l.id} className="font-semibold text-stone-800">
                    {l.pricing?.noticePeriodDays ? `${l.pricing.noticePeriodDays} Days` : '30 Days'}
                  </span>
                ))}
              </div>
            </div>

            {/* Amenities Section */}
            <div className="py-4 border-b border-[#E9E3D5]">
              <div className="grid grid-cols-5 gap-4 py-2 text-xs">
                <span className="font-bold text-[#1A1A1A] uppercase tracking-wider text-[11px]">Key Amenities</span>
              </div>
              {[
                { label: 'High Speed WiFi', enumVal: Amenity.WIFI },
                { label: 'Meals Included (Mess)', enumVal: Amenity.FOOD_INCLUDED },
                { label: 'Air Conditioning (AC)', enumVal: Amenity.AC },
                { label: 'Power Backup (Inverter/DG)', enumVal: Amenity.POWER_BACKUP },
                { label: 'Washing Machine / Laundry', enumVal: Amenity.LAUNDRY },
                { label: 'RO Drinking Water', enumVal: Amenity.WATER_PURIFIER },
                { label: 'Room Cleaning', enumVal: Amenity.ROOM_CLEANING },
                { label: 'CCTV Security', enumVal: Amenity.CCTV },
              ].map(({ label, enumVal }) => (
                <div key={enumVal} className="grid grid-cols-5 gap-4 py-2 text-xs border-t border-[#E9E3D5]/50 items-center">
                  <span className="font-medium text-stone-600 pl-2">{label}</span>
                  {listings.map((l) => {
                    const hasAmenity = l.amenities?.includes(enumVal);
                    return (
                      <span key={l.id} className="flex items-center">
                        {hasAmenity ? (
                          <span className="inline-flex items-center gap-1 text-emerald-700 font-semibold">
                            <Check className="w-4 h-4 text-emerald-600" /> Yes
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-stone-400">
                            <Minus className="w-4 h-4" /> No
                          </span>
                        )}
                      </span>
                    );
                  })}
                </div>
              ))}
            </div>

            {/* Safety & Rules Section */}
            <div className="py-4">
              <div className="grid grid-cols-5 gap-4 py-2 text-xs">
                <span className="font-bold text-[#1A1A1A] uppercase tracking-wider text-[11px]">Safety & Gender</span>
              </div>
              <div className="grid grid-cols-5 gap-4 py-2 text-xs items-center">
                <span className="font-medium text-stone-600 pl-2">Gender Category</span>
                {listings.map((l) => (
                  <span key={l.id} className="capitalize font-semibold text-stone-800">
                    {l.targetGender}
                  </span>
                ))}
              </div>
              <div className="grid grid-cols-5 gap-4 py-2 text-xs items-center bg-white/50 rounded-lg">
                <span className="font-medium text-stone-600 pl-2">UrbanMate Verified</span>
                {listings.map((l) => (
                  <span key={l.id} className="flex items-center gap-1 font-semibold text-[#0D4744]">
                    <ShieldCheck className="w-4 h-4" /> Physical Verification Done
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="px-6 py-3 bg-stone-100 border-t border-[#E9E3D5] flex items-center justify-between">
          <span className="text-xs text-stone-500">
            Tip: All prices include UrbanMate zero-brokerage guarantee.
          </span>
          <button
            onClick={onClose}
            className="px-5 py-2 text-xs font-bold text-white bg-[#1A1A1A] hover:bg-stone-800 rounded-lg transition-colors"
          >
            Close Comparison
          </button>
        </div>
      </div>
    </div>
  );
}
