'use client';

import React from 'react';
import { X, Check, Minus, ShieldCheck, MapPin, IndianRupee, MessageCircle } from 'lucide-react';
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
    { key: Amenity.FOOD_INCLUDED, label: '3-Meal Food Included' },
    { key: Amenity.ATTACHED_WASHROOM, label: 'Attached Washroom' },
    { key: Amenity.POWER_BACKUP, label: '24/7 Power Backup' },
    { key: Amenity.CCTV, label: 'CCTV Surveillance' },
    { key: Amenity.LAUNDRY, label: 'Laundry Service' },
    { key: Amenity.BIOMETRIC, label: 'Biometric Access' },
    { key: Amenity.NO_CURFEW, label: 'No Strict Curfew' },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-ink/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white border border-sand-300 rounded-2xl shadow-modal max-w-5xl w-full max-h-[90vh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-sand-200 bg-sand-50">
          <div>
            <span className="text-[10px] uppercase font-bold tracking-widest text-terracotta">Side-by-Side Analysis</span>
            <h2 className="font-serif text-xl font-bold text-ink">Compare Student Accommodations</h2>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-ink-500 hover:text-ink hover:bg-sand-200 rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Comparison Matrix */}
        <div className="p-6 overflow-y-auto flex-1">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {/* Attributes column */}
            <div className="hidden md:block space-y-4 font-sans text-xs text-ink-500 pt-36">
              <div className="py-2.5 font-semibold text-ink border-b border-sand-200">Monthly Rent (Double)</div>
              <div className="py-2.5 font-semibold text-ink border-b border-sand-200">Security Deposit</div>
              <div className="py-2.5 font-semibold text-ink border-b border-sand-200">Notice Period</div>
              <div className="py-2.5 font-semibold text-ink border-b border-sand-200">Target Gender</div>
              <div className="py-2.5 font-semibold text-ink border-b border-sand-200">Vetted Status</div>
              {allAmenities.map((a) => (
                <div key={a.key} className="py-2 border-b border-sand-100">{a.label}</div>
              ))}
            </div>

            {/* Compared listings */}
            {listings.map((item) => (
              <div key={item.id} className="editorial-card p-4 flex flex-col bg-sand-50/50">
                <div className="relative mb-3">
                  <button
                    onClick={() => onRemove(item.id)}
                    className="absolute top-2 right-2 p-1 bg-ink/70 hover:bg-terracotta text-white rounded-full transition-colors z-10"
                    title="Remove"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                  <img
                    src={item.images?.[0]?.url || 'https://images.unsplash.com/photo-1555854877-bab0e564b8d5?auto=format&fit=crop&w=600&q=80'}
                    alt={item.title}
                    className="w-full h-28 object-cover rounded-lg"
                  />
                </div>

                <h3 className="font-serif font-bold text-ink text-sm mb-1 line-clamp-1">{item.title}</h3>
                <div className="flex items-center gap-1 text-[11px] text-ink-500 mb-3">
                  <MapPin className="w-3 h-3 text-terracotta" />
                  <span className="truncate">{item.locality}</span>
                </div>

                <div className="space-y-4 text-xs divide-y divide-sand-200">
                  <div className="py-2 flex items-center justify-between">
                    <span className="md:hidden text-ink-400">Rent:</span>
                    <span className="font-bold text-ink font-serif text-base">
                      ₹{item.pricing?.doubleOccupancyPrice?.toLocaleString('en-IN') || item.pricing?.singleOccupancyPrice || '9,500'}/mo
                    </span>
                  </div>

                  <div className="py-2 flex items-center justify-between">
                    <span className="md:hidden text-ink-400">Deposit:</span>
                    <span className="text-ink-700">₹{item.pricing?.securityDeposit?.toLocaleString('en-IN') || '15,000'}</span>
                  </div>

                  <div className="py-2 flex items-center justify-between">
                    <span className="md:hidden text-ink-400">Notice:</span>
                    <span className="text-ink-700">{item.pricing?.noticePeriodDays || 30} Days</span>
                  </div>

                  <div className="py-2 flex items-center justify-between uppercase font-semibold text-[10px]">
                    <span className="md:hidden text-ink-400 capitalize">Gender:</span>
                    <span className="text-terracotta">{item.targetGender}</span>
                  </div>

                  <div className="py-2 flex items-center justify-between">
                    <span className="md:hidden text-ink-400">Verified:</span>
                    {item.isVerified ? (
                      <span className="inline-flex items-center gap-1 text-sage-600 font-semibold text-[11px]">
                        <ShieldCheck className="w-4 h-4 text-sage" /> Yes
                      </span>
                    ) : (
                      <span className="text-ink-400 text-[11px]">Pending</span>
                    )}
                  </div>

                  {allAmenities.map((a) => {
                    const hasAmenity = item.amenities?.includes(a.key);
                    return (
                      <div key={a.key} className="py-2 flex items-center justify-between">
                        <span className="md:hidden text-ink-400">{a.label}:</span>
                        {hasAmenity ? (
                          <Check className="w-4 h-4 text-sage-600 font-bold" />
                        ) : (
                          <Minus className="w-4 h-4 text-ink-300" />
                        )}
                      </div>
                    );
                  })}
                </div>

                {/* Direct Action */}
                <div className="mt-4 pt-3 border-t border-sand-200">
                  <a
                    href={`https://wa.me/919876543210?text=Hello%2C%20inquiry%20regarding%20${encodeURIComponent(item.title)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full flex items-center justify-center gap-1.5 py-2 rounded-lg bg-sage-50 text-sage-700 border border-sage-200 text-xs font-semibold hover:bg-sage-100 transition-colors"
                  >
                    <MessageCircle className="w-3.5 h-3.5 text-sage" />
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
