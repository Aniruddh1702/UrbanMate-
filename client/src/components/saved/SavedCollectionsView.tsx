'use client';

import React from 'react';
import { 
  Bookmark, 
  Trash2, 
  MapPin, 
  ArrowRight, 
  Phone, 
  MessageCircle, 
  Home, 
  UtensilsCrossed, 
  ExternalLink 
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
      <div className="editorial-card p-6 bg-white space-y-2">
        <div className="flex items-center gap-2">
          <span className="editorial-badge bg-terracotta-50 text-terracotta border border-terracotta-200">
            <Bookmark className="w-3.5 h-3.5 text-terracotta" /> Student Vault
          </span>
          <span className="text-xs text-ink-400">• Personal Shortlist</span>
        </div>
        <h1 className="font-serif text-2xl md:text-3xl font-bold text-ink">
          Saved Residences & Campus Provisions
        </h1>
        <p className="text-xs text-ink-500 max-w-xl">
          Quickly review your curated shortlist of verified student accommodations and daily essentials. Connect directly with wardens and service providers.
        </p>
      </div>

      {totalSaved === 0 ? (
        <div className="editorial-card p-12 text-center bg-white">
          <div className="w-12 h-12 rounded-full bg-sand-200 text-ink-500 flex items-center justify-center mx-auto mb-3">
            <Bookmark className="w-6 h-6" />
          </div>
          <h3 className="font-serif text-lg font-bold text-ink mb-1">Your vault is currently empty</h3>
          <p className="text-xs text-ink-500 max-w-sm mx-auto mb-4">
            Click the bookmark icon on any student residence or local service to build your personal campus relocation shortlist.
          </p>
          <button
            onClick={onNavigateToHousing}
            className="px-4 py-2 bg-ink text-sand-100 rounded-lg text-xs font-semibold hover:bg-terracotta transition-colors shadow-sm"
          >
            Explore Student Residences
          </button>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Saved Accommodations Section */}
          {savedAccommodations.length > 0 && (
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <Home className="w-4 h-4 text-terracotta" />
                <h2 className="font-serif text-lg font-bold text-ink">
                  Saved Accommodations ({savedAccommodations.length})
                </h2>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {savedAccommodations.map((item) => (
                  <div key={item.id} className="editorial-card p-4 bg-white flex flex-col justify-between">
                    <div>
                      <div className="relative mb-3 aspect-[16/10] rounded-lg overflow-hidden bg-sand-200">
                        <img
                          src={item.images?.[0]?.url || 'https://images.unsplash.com/photo-1555854877-bab0e564b8d5?auto=format&fit=crop&w=600&q=80'}
                          alt={item.title}
                          className="w-full h-full object-cover"
                        />
                        <button
                          onClick={() => onRemoveAccommodation(item.id)}
                          className="absolute top-2 right-2 p-1.5 bg-ink/70 hover:bg-terracotta text-white rounded-md transition-colors"
                          title="Remove from saved"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <div className="flex items-center gap-1 text-[11px] text-ink-500 mb-1">
                        <MapPin className="w-3 h-3 text-terracotta" />
                        <span className="truncate">{item.locality}</span>
                      </div>
                      <h3 className="font-serif font-bold text-sm text-ink line-clamp-1 mb-1">
                        {item.title}
                      </h3>
                      <p className="text-xs text-ink-500 line-clamp-2 mb-3">
                        {item.description}
                      </p>
                    </div>

                    <div className="pt-3 border-t border-sand-200 flex items-center justify-between">
                      <span className="font-serif font-bold text-base text-ink">
                        ₹{(item.pricing?.doubleOccupancyPrice || item.pricing?.singleOccupancyPrice || 9000).toLocaleString('en-IN')}/mo
                      </span>

                      <a
                        href={`https://wa.me/919876543210?text=Hello%2C%20inquiry%20regarding%20${encodeURIComponent(item.title)}%20from%20UrbanMate.`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-sage text-white text-xs font-semibold hover:bg-sage-600 transition-colors"
                      >
                        <MessageCircle className="w-3.5 h-3.5" />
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
            <div className="space-y-3 pt-4">
              <div className="flex items-center gap-2">
                <UtensilsCrossed className="w-4 h-4 text-terracotta" />
                <h2 className="font-serif text-lg font-bold text-ink">
                  Saved Local Services ({savedServices.length})
                </h2>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {savedServices.map((srv) => (
                  <div key={srv.id} className="editorial-card p-4 bg-white flex flex-col justify-between">
                    <div>
                      <div className="flex items-start justify-between gap-2 mb-2">
                        <span className="editorial-badge bg-sand-200 text-ink-700 text-[10px]">
                          {srv.category?.replace('_', ' ')}
                        </span>
                        <button
                          onClick={() => onRemoveService(srv.id)}
                          className="p-1 text-ink-400 hover:text-terracotta transition-colors"
                          title="Remove from saved"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>

                      <h3 className="font-serif font-bold text-sm text-ink mb-1 line-clamp-1">
                        {srv.name}
                      </h3>
                      <p className="text-xs text-ink-500 line-clamp-2 mb-2">
                        {srv.description}
                      </p>
                      <p className="text-[11px] text-ink-400">{srv.address}</p>
                    </div>

                    <div className="pt-3 border-t border-sand-200 flex items-center justify-between mt-3">
                      <span className="font-serif font-bold text-sm text-ink">
                        ₹{srv.startingPrice?.toLocaleString('en-IN')}
                      </span>

                      <a
                        href={`https://wa.me/${(srv.contactNumber || '919876543210').replace(/[^0-9]/g, '')}?text=Hello%2C%20inquiry%20regarding%20${encodeURIComponent(srv.name)}.`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-sage text-white text-xs font-semibold hover:bg-sage-600 transition-colors"
                      >
                        <MessageCircle className="w-3.5 h-3.5" />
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
