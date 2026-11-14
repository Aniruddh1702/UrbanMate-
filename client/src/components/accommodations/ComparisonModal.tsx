'use client';

import React from 'react';
import { X, Check, Minus, ShieldCheck, MapPin, MessageCircle } from 'lucide-react';
import { AccommodationListingDTO, Amenity } from '@urbanmate/shared';

interface ComparisonModalProps {
  listings: AccommodationListingDTO[];
  onClose: () => void;
  onRemove: (id: string) => void;
}

export default function ComparisonModal({ listings, onClose, onRemove }: ComparisonModalProps) {
  if (listings.length === 0) return null;

  const allAmenities = [
    { key: Amenity.WIFI, label: 'High-speed WiFi' },
    { key: Amenity.AC, label: 'Air Conditioning' },
    { key: Amenity.FOOD_INCLUDED, label: '3-Meal Food Mess' },
    { key: Amenity.ATTACHED_WASHROOM, label: 'Attached Washroom' },
    { key: Amenity.POWER_BACKUP, label: '24/7 Power Backup' },
    { key: Amenity.CCTV, label: 'CCTV Security' },
    { key: Amenity.LAUNDRY, label: 'Laundry Service' },
    { key: Amenity.BIOMETRIC, label: 'Biometric Access' },
    { key: Amenity.NO_CURFEW, label: 'Flexible Curfew' },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-navyText/60 backdrop-blur-md animate-in fade-in duration-200">
      <div className="bg-white border border-skyBrand-100 rounded-3xl shadow-modal-serko max-w-5xl w-full max-h-[90vh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-skyBrand-100 bg-skyBrand-50/50">
          <div>
            <span className="text-[10px] uppercase font-bold tracking-wider text-skyBrand-600">Side-by-Side Analysis</span>
            <h2 className="font-heading text-xl font-extrabold text-navyText">Compare Student Accommodations</h2>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-navyText-400 hover:text-navyText hover:bg-skyBrand-100 rounded-xl transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Comparison Matrix */}
        <div className="p-6 overflow-y-auto flex-1">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {/* Attributes column */}
            <div className="hidden md:block space-y-4 font-sans text-xs text-navyText-500 pt-36">
              <div className="py-2.5 font-bold text-navyText border-b border-skyBrand-100">Monthly Rent (Double)</div>
              <div className="py-2.5 font-bold text-navyText border-b border-skyBrand-100">Security Deposit</div>
              <div className="py-2.5 font-bold text-navyText border-b border-skyBrand-100">Notice Period</div>
              <div className="py-2.5 font-bold text-navyText border-b border-skyBrand-100">Gender Target</div>
              <div className="py-2.5 font-bold text-navyText border-b border-skyBrand-100">Vetted Status</div>
              {allAmenities.map((a) => (
                <div key={a.key} className="py-2 border-b border-skyBrand-50">{a.label}</div>
              ))}
            </div>

            {/* Compared listings */}
            {listings.map((item) => (
              <div key={item.id} className="p-4 rounded-3xl bg-skyBrand-50/40 border border-skyBrand-100 flex flex-col">
                <div className="relative mb-3 aspect-[16/10] rounded-2xl overflow-hidden bg-skyBrand-100">
                  <button
                    onClick={() => onRemove(item.id)}
                    className="absolute top-2 right-2 p-1.5 bg-navyText/70 hover:bg-roseBrand-500 text-white rounded-full transition-colors z-10"
                    title="Remove"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                  <img
                    src={item.images?.[0]?.url || 'https://images.unsplash.com/photo-1555854877-bab0e564b8d5?auto=format&fit=crop&w=600&q=80'}
                    alt={item.title}
                    className="w-full h-full object-cover"
                  />
                </div>

                <h3 className="font-heading font-bold text-navyText text-sm mb-1 line-clamp-1">{item.title}</h3>
                <div className="flex items-center gap-1 text-[11px] text-navyText-500 mb-3">
                  <MapPin className="w-3 h-3 text-skyBrand-500" />
                  <span className="truncate">{item.locality}</span>
                </div>

                <div className="space-y-4 text-xs divide-y divide-skyBrand-100">
                  <div className="py-2 flex items-center justify-between">
                    <span className="md:hidden text-navyText-400 font-medium">Rent:</span>
                    <span className="font-heading font-bold text-navyText text-base">
                      ₹{item.pricing?.doubleOccupancyPrice?.toLocaleString('en-IN') || item.pricing?.singleOccupancyPrice || '9,500'}/mo
                    </span>
                  </div>

                  <div className="py-2 flex items-center justify-between">
                    <span className="md:hidden text-navyText-400 font-medium">Deposit:</span>
                    <span className="text-navyText-700 font-semibold">₹{item.pricing?.securityDeposit?.toLocaleString('en-IN') || '15,000'}</span>
                  </div>

                  <div className="py-2 flex items-center justify-between">
                    <span className="md:hidden text-navyText-400 font-medium">Notice:</span>
                    <span className="text-navyText-700 font-semibold">{item.pricing?.noticePeriodDays || 30} Days</span>
                  </div>

                  <div className="py-2 flex items-center justify-between uppercase font-bold text-[10px]">
                    <span className="md:hidden text-navyText-400 capitalize">Gender:</span>
                    <span className="text-skyBrand-600">{item.targetGender}</span>
                  </div>

                  <div className="py-2 flex items-center justify-between">
                    <span className="md:hidden text-navyText-400 font-medium">Verified:</span>
                    {item.isVerified ? (
                      <span className="inline-flex items-center gap-1 text-emerald-600 font-bold text-[11px]">
                        <ShieldCheck className="w-4 h-4 text-emerald-500" /> Vetted
                      </span>
                    ) : (
                      <span className="text-navyText-400 text-[11px]">Pending</span>
                    )}
                  </div>

                  {allAmenities.map((a) => {
                    const hasAmenity = item.amenities?.includes(a.key);
                    return (
                      <div key={a.key} className="py-2 flex items-center justify-between">
                        <span className="md:hidden text-navyText-400">{a.label}:</span>
                        {hasAmenity ? (
                          <Check className="w-4 h-4 text-emerald-600 font-bold" />
                        ) : (
                          <Minus className="w-4 h-4 text-navyText-300" />
                        )}
                      </div>
                    );
                  })}
                </div>

                <div className="mt-4 pt-3 border-t border-skyBrand-100">
                  <a
                    href={`https://wa.me/919876543210?text=Hello%2C%20inquiry%20regarding%20${encodeURIComponent(item.title)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full flex items-center justify-center gap-1.5 py-2.5 rounded-2xl bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-bold hover:bg-emerald-100 transition-colors shadow-sm"
                  >
                    <MessageCircle className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Inquire Host</span>
                  </a>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
