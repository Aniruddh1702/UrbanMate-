'use client';

import React, { useState } from 'react';
import { 
  UtensilsCrossed, 
  Shirt, 
  Droplet, 
  Pill, 
  Printer, 
  Wifi, 
  Phone, 
  MessageCircle, 
  Star, 
  ShieldCheck, 
  Truck, 
  Check, 
  Bookmark,
  Search,
  IndianRupee
} from 'lucide-react';
import { ServiceListingDTO, ServiceCategory } from '@urbanmate/shared';

interface LocalServicesViewProps {
  initialServices: ServiceListingDTO[];
  savedIds: string[];
  onToggleSave: (id: string) => void;
}

export default function LocalServicesView({
  initialServices,
  savedIds,
  onToggleSave,
}: LocalServicesViewProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Fallback curated services if backend returns empty
  const defaultServices = [
    {
      id: 'srv_1',
      name: 'Annapurna Homestyle Tiffin & Meal Mess',
      description: 'Hygienic pure-veg North & South Indian student meal subscriptions. Fresh roti, dal, sabzi & rice delivered twice daily in insulated hot carriers.',
      category: ServiceCategory.TIFFIN_MEALS,
      startingPrice: 2800,
      contactNumber: '+919876501234',
      deliveryAvailable: true,
      hygieneRating: 4.9,
      isVerified: true,
      address: 'Near Christ Back Gate, SG Palya',
      tags: ['North Indian', 'Pure Veg', '2 Meals/Day', 'Free Delivery'],
    },
    {
      id: 'srv_2',
      name: 'SpeedClean Student Valet Laundry & Dry Cleaners',
      description: 'Doorstep student laundry pickup with 24-hour turnaround. Wash, steam press & fold by the kg with anti-bacterial garment wash.',
      category: ServiceCategory.LAUNDRY,
      startingPrice: 65,
      contactNumber: '+919876505678',
      deliveryAvailable: true,
      hygieneRating: 4.8,
      isVerified: true,
      address: '1st Cross, Tavarekere Main Road',
      tags: ['Wash & Iron', 'Doorstep Pickup', '₹65/kg', '24hr Turnaround'],
    },
    {
      id: 'srv_3',
      name: 'BlueDrop 20L Certified RO Water Can Supply',
      description: 'Scheduled weekly delivery of sanitized 20-Litre ISI-certified drinking water cans directly to hostel rooms and PG floors.',
      category: ServiceCategory.WATER_CAN,
      startingPrice: 50,
      contactNumber: '+919876509988',
      deliveryAvailable: true,
      hygieneRating: 5.0,
      isVerified: true,
      address: 'Koramangala 8th Block',
      tags: ['Sanitized Cans', 'Doorstep Delivery', '₹50/Can', 'Instant Re-order'],
    },
    {
      id: 'srv_4',
      name: 'Apollo 24/7 Night Campus Apothecary',
      description: '24-Hour registered pharmacy stocked with student medical essentials, ORS, fever relief, first aid supplies and prescription delivery.',
      category: ServiceCategory.PHARMACY,
      startingPrice: 40,
      contactNumber: '+919876503322',
      deliveryAvailable: true,
      hygieneRating: 4.9,
      isVerified: true,
      address: 'Hosur Main Road, Opposite Forum Mall',
      tags: ['24/7 Open', 'Student Discount', 'Emergency Meds', 'Express 15-min'],
    },
    {
      id: 'srv_5',
      name: 'XeroxPoint Fast Academic Printing & Thesis Binding',
      description: 'High-speed color printing, assignment spiral binding, hardbound thesis embossing, and stationery supplies near college gate.',
      category: ServiceCategory.STATIONERY_PRINTING,
      startingPrice: 2,
      contactNumber: '+919876507711',
      deliveryAvailable: true,
      hygieneRating: 4.7,
      isVerified: true,
      address: 'SG Palya Main Road (Opposite Gate 1)',
      tags: ['₹2/Page Print', 'Hardbound Binding', 'Online WhatsApp Print', 'Open till 11 PM'],
    },
  ];

  const services = initialServices?.length > 0 ? initialServices : defaultServices;

  const categories = [
    { id: 'all', label: 'All Provisions', icon: UtensilsCrossed },
    { id: ServiceCategory.TIFFIN_MEALS, label: 'Tiffins & Meals', icon: UtensilsCrossed },
    { id: ServiceCategory.LAUNDRY, label: 'Valet Laundry', icon: Shirt },
    { id: ServiceCategory.WATER_CAN, label: 'Pure Water Cans', icon: Droplet },
    { id: ServiceCategory.PHARMACY, label: '24/7 Pharmacy', icon: Pill },
    { id: ServiceCategory.STATIONERY_PRINTING, label: 'Printing & Xerox', icon: Printer },
  ];

  const filteredServices = services.filter((srv) => {
    if (selectedCategory !== 'all' && srv.category !== selectedCategory) {
      return false;
    }
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchName = srv.name?.toLowerCase().includes(q);
      const matchDesc = srv.description?.toLowerCase().includes(q);
      if (!matchName && !matchDesc) return false;
    }
    return true;
  });

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="editorial-card p-6 bg-white space-y-2">
        <div className="flex items-center gap-2">
          <span className="editorial-badge bg-terracotta-50 text-terracotta border border-terracotta-200">
            <UtensilsCrossed className="w-3.5 h-3.5 text-terracotta" /> Student Provisions Directory
          </span>
          <span className="text-xs text-ink-400">• Vetted Campus Providers</span>
        </div>
        <h1 className="font-serif text-2xl md:text-3xl font-bold text-ink">
          Daily Essentials & Student Services
        </h1>
        <p className="text-xs text-ink-500 max-w-2xl">
          Clean tiffin meal subscriptions, per-kg valet laundry pickup, sanitized drinking water cans, and late-night medical emergency delivery around your campus.
        </p>

        {/* Category Filter Pills & Search */}
        <div className="pt-4 border-t border-sand-200 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-2">
            {categories.map((cat) => {
              const Icon = cat.icon;
              const active = selectedCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                    active
                      ? 'bg-ink text-sand-100 shadow-sm'
                      : 'bg-sand-50 border border-sand-300 text-ink-600 hover:border-sand-400'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{cat.label}</span>
                </button>
              );
            })}
          </div>

          <div className="relative w-full md:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-ink-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search tiffin, laundry..."
              className="w-full pl-9 pr-3 py-1.5 text-xs bg-sand-50 border border-sand-300 rounded-lg text-ink focus:outline-none focus:border-terracotta"
            />
          </div>
        </div>
      </div>

      {/* Services Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredServices.map((srv: any) => {
          const isSaved = savedIds.includes(srv.id);
          return (
            <div key={srv.id} className="editorial-card p-5 bg-white flex flex-col justify-between hover:border-sand-400">
              <div className="space-y-3">
                {/* Top Badges */}
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    <span className="editorial-badge bg-sand-200 text-ink-700 text-[10px]">
                      {srv.category?.replace('_', ' ')}
                    </span>
                    {srv.deliveryAvailable && (
                      <span className="editorial-badge bg-sage-50 text-sage-700 border border-sage-200 text-[10px]">
                        <Truck className="w-3 h-3 text-sage" /> Delivery
                      </span>
                    )}
                  </div>
                  <button
                    onClick={() => onToggleSave(srv.id)}
                    className={`p-1.5 rounded-md border transition-colors ${
                      isSaved
                        ? 'bg-terracotta text-white border-terracotta'
                        : 'border-sand-300 text-ink-500 hover:bg-sand-100'
                    }`}
                    title={isSaved ? 'Remove bookmark' : 'Save bookmark'}
                  >
                    <Bookmark className={`w-3.5 h-3.5 ${isSaved ? 'fill-current' : ''}`} />
                  </button>
                </div>

                {/* Title & Description */}
                <div>
                  <h3 className="font-serif font-bold text-lg text-ink mb-1 line-clamp-1">
                    {srv.name}
                  </h3>
                  <p className="text-xs text-ink-500 leading-relaxed line-clamp-2">
                    {srv.description}
                  </p>
                </div>

                {/* Rating & Location */}
                <div className="flex items-center justify-between text-xs text-ink-600 pt-1">
                  <div className="flex items-center gap-1">
                    <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
                    <span className="font-semibold text-ink">{srv.hygieneRating || 4.8}</span>
                    <span className="text-ink-400">(Hygiene Score)</span>
                  </div>
                  <span className="text-[11px] text-ink-400 truncate max-w-[140px]">{srv.address}</span>
                </div>

                {/* Service Tag Chips */}
                {srv.tags && (
                  <div className="flex flex-wrap gap-1 pt-1">
                    {srv.tags.map((t: string) => (
                      <span key={t} className="text-[10px] text-ink-600 bg-sand-100 px-2 py-0.5 rounded border border-sand-200">
                        {t}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              {/* Price & Action Footer */}
              <div className="mt-5 pt-3 border-t border-sand-200 flex items-center justify-between">
                <div>
                  <span className="text-[10px] text-ink-400 uppercase font-semibold block">Starts from</span>
                  <div className="flex items-baseline gap-0.5">
                    <span className="font-serif text-lg font-bold text-ink">
                      ₹{srv.startingPrice?.toLocaleString('en-IN')}
                    </span>
                    <span className="text-[11px] text-ink-500">
                      {srv.category === ServiceCategory.TIFFIN_MEALS ? '/mo' : srv.category === ServiceCategory.LAUNDRY ? '/kg' : '/order'}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-1.5">
                  <a
                    href={`tel:${srv.contactNumber || '+919876543210'}`}
                    className="p-2 rounded-lg border border-sand-300 text-ink-700 hover:bg-sand-100 transition-colors"
                    title="Direct Phone Call"
                  >
                    <Phone className="w-4 h-4" />
                  </a>

                  <a
                    href={`https://wa.me/${(srv.contactNumber || '919876543210').replace(/[^0-9]/g, '')}?text=Hello%2C%20I%20would%20like%20to%20order%20or%20subscribe%20to%20${encodeURIComponent(srv.name)}%20via%20UrbanMate.`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-sage text-white text-xs font-semibold hover:bg-sage-600 transition-colors shadow-sm"
                  >
                    <MessageCircle className="w-3.5 h-3.5" />
                    <span>WhatsApp Order</span>
                  </a>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
