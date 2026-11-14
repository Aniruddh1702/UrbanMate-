'use client';

import React from 'react';
import { 
  Bookmark, 
  Trash2, 
  MapPin, 
  MessageCircle, 
  Home, 
  UtensilsCrossed 
} from 'lucide-react';
import { AccommodationListingDTO, ServiceListingDTO } from '@urbanmate/shared';

interface SavedCollectionsViewProps {
  savedAccommodationIds: string[];
  savedServiceIds: string[];
  allAccommodations: AccommodationListingDTO[];
  allServices: ServiceListingDTO[];
  onRemoveAccommodation: (id: string) => void;
  onRemoveService: (id: string) => void;
  onNavigateToHousing: () => void;
}

export default function SavedCollectionsView({
  savedAccommodationIds,
  savedServiceIds,
  allAccommodations,
  allServices,
  onRemoveAccommodation,
  onRemoveService,
  onNavigateToHousing,
}: SavedCollectionsViewProps) {
  const savedAccommodations = allAccommodations.filter((a) => savedAccommodationIds.includes(a.id));
  const savedServices = allServices.filter((s) => savedServiceIds.includes(s.id));

  const totalSaved = savedAccommodations.length + savedServices.length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="serko-surface p-6 sm:p-8 bg-white space-y-2">
        <div className="flex items-center gap-2">
          <span className="serko-pill bg-skyBrand-100 text-skyBrand-700 font-bold border border-skyBrand-200">
            <Bookmark className="w-3.5 h-3.5 text-skyBrand-500" /> Student Shortlist
          </span>
          <span className="text-xs text-navyText-400 font-medium">• Saved Places</span>
        </div>
        <h1 className="font-heading text-2xl sm:text-3xl font-extrabold text-navyText">
          Saved Residences & Campus Provisions
        </h1>
        <p className="text-xs sm:text-sm text-navyText-500 max-w-xl font-medium">
          Quickly review your saved student accommodations and daily essentials. Connect directly with wardens and service providers.
        </p>
      </div>

      {totalSaved === 0 ? (
        <div className="serko-surface p-12 text-center bg-white">
          <div className="w-12 h-12 rounded-2xl bg-skyBrand-50 text-skyBrand-500 flex items-center justify-center mx-auto mb-3">
            <Bookmark className="w-6 h-6" />
          </div>
          <h3 className="font-heading text-lg font-bold text-navyText mb-1">Your saved list is empty</h3>
          <p className="text-xs text-navyText-500 max-w-sm mx-auto mb-4 font-medium">
            Bookmark student residences or local services to create your relocation shortlist.
          </p>
          <button
            onClick={onNavigateToHousing}
            className="px-5 py-2.5 bg-skyBrand-500 text-white rounded-2xl text-xs font-bold hover:bg-skyBrand-600 transition-colors shadow-sky-soft"
          >
            Explore Accommodations
          </button>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Saved Accommodations Section */}
          {savedAccommodations.length > 0 && (
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <Home className="w-4 h-4 text-skyBrand-500" />
                <h2 className="font-heading text-lg font-extrabold text-navyText">
                  Saved Accommodations ({savedAccommodations.length})
                </h2>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {savedAccommodations.map((item) => (
                  <div key={item.id} className="serko-surface p-5 bg-white flex flex-col justify-between">
                    <div>
                      <div className="relative mb-3 aspect-[16/10] rounded-2xl overflow-hidden bg-skyBrand-50">
                        <img
                          src={item.images?.[0]?.url || 'https://images.unsplash.com/photo-1555854877-bab0e564b8d5?auto=format&fit=crop&w=600&q=80'}
                          alt={item.title}
                          className="w-full h-full object-cover"
                        />
                        <button
                          onClick={() => onRemoveAccommodation(item.id)}
                          className="absolute top-2 right-2 p-1.5 bg-navyText/70 hover:bg-roseBrand-500 text-white rounded-xl transition-colors"
                          title="Remove from saved"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <div className="flex items-center gap-1 text-[11px] text-navyText-500 font-semibold mb-1">
                        <MapPin className="w-3 h-3 text-skyBrand-500" />
                        <span className="truncate">{item.locality}</span>
                      </div>
                      <h3 className="font-heading font-bold text-sm text-navyText line-clamp-1 mb-1">
                        {item.title}
                      </h3>
                      <p className="text-xs text-navyText-500 line-clamp-2 mb-3 font-medium">
                        {item.description}
                      </p>
                    </div>

                    <div className="pt-3 border-t border-skyBrand-50 flex items-center justify-between">
                      <span className="font-heading font-extrabold text-base text-navyText">
                        ₹{(item.pricing?.doubleOccupancyPrice || item.pricing?.singleOccupancyPrice || 9000).toLocaleString('en-IN')}/mo
                      </span>

                      <a
                        href={`https://wa.me/919876543210?text=Hello%2C%20inquiry%20regarding%20${encodeURIComponent(item.title)}%20from%20UrbanMate.`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-bold hover:bg-emerald-100 transition-colors"
                      >
                        <MessageCircle className="w-3.5 h-3.5 text-emerald-600" />
                        <span>Chat Warden</span>
                      </a>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Saved Services Section */}
          {savedServices.length > 0 && (
            <div className="space-y-4 pt-4">
              <div className="flex items-center gap-2">
                <UtensilsCrossed className="w-4 h-4 text-skyBrand-500" />
                <h2 className="font-heading text-lg font-extrabold text-navyText">
                  Saved Services ({savedServices.length})
                </h2>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {savedServices.map((srv) => (
                  <div key={srv.id} className="serko-surface p-5 bg-white flex flex-col justify-between">
                    <div>
                      <div className="flex items-start justify-between gap-2 mb-2">
                        <span className="serko-pill bg-skyBrand-50 text-skyBrand-700 text-[10px] font-bold border border-skyBrand-100">
                          {srv.category?.replace('_', ' ')}
                        </span>
                        <button
                          onClick={() => onRemoveService(srv.id)}
                          className="p-1 text-navyText-400 hover:text-roseBrand-500 transition-colors"
                          title="Remove from saved"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>

                      <h3 className="font-heading font-bold text-sm text-navyText mb-1 line-clamp-1">
                        {srv.name}
                      </h3>
                      <p className="text-xs text-navyText-500 line-clamp-2 mb-2 font-medium">
                        {srv.description}
                      </p>
                      <p className="text-[11px] text-navyText-400 font-medium">{srv.address}</p>
                    </div>

                    <div className="pt-3 border-t border-skyBrand-50 flex items-center justify-between mt-3">
                      <span className="font-heading font-extrabold text-sm text-navyText">
                        ₹{srv.startingPrice?.toLocaleString('en-IN')}
                      </span>

                      <a
                        href={`https://wa.me/${(srv.contactNumber || '919876543210').replace(/[^0-9]/g, '')}?text=Hello%2C%20inquiry%20regarding%20${encodeURIComponent(srv.name)}.`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-bold hover:bg-emerald-100 transition-colors"
                      >
                        <MessageCircle className="w-3.5 h-3.5 text-emerald-600" />
                        <span>Order / Contact</span>
                      </a>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
