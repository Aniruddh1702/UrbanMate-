'use client';

import React, { useState } from 'react';
import { 
  UtensilsCrossed, 
  Shirt, 
  Droplet, 
  Pill, 
  Printer, 
  Phone, 
  MessageCircle, 
  Star, 
  Truck, 
  Bookmark, 
  Search 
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
      name: 'XeroxPoint Fast Academic Printing & Binding',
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
    { id: 'all', label: 'All Services', icon: UtensilsCrossed },
    { id: ServiceCategory.TIFFIN_MEALS, label: 'Tiffins & Meals', icon: UtensilsCrossed },
    { id: ServiceCategory.LAUNDRY, label: 'Valet Laundry', icon: Shirt },
    { id: ServiceCategory.WATER_CAN, label: 'Water Cans', icon: Droplet },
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
      <div className="serko-surface p-6 sm:p-8 bg-white space-y-3">
        <div className="flex items-center gap-2">
          <span className="serko-pill bg-skyBrand-100 text-skyBrand-700 font-bold border border-skyBrand-200">
            <UtensilsCrossed className="w-3.5 h-3.5 text-skyBrand-500" /> Student Provisions
          </span>
          <span className="text-xs text-navyText-400 font-medium">• Vetted Campus Providers</span>
        </div>
        <h1 className="font-heading text-2xl sm:text-3xl font-extrabold text-navyText">
          Daily Essentials & Local Services
        </h1>
        <p className="text-xs sm:text-sm text-navyText-500 max-w-2xl font-medium">
          Clean tiffin meal subscriptions, per-kg valet laundry, purified water cans, and late-night medicine delivery around campus.
        </p>

        {/* Category Filter Pills & Search */}
        <div className="pt-4 border-t border-skyBrand-100 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-2">
            {categories.map((cat) => {
              const Icon = cat.icon;
              const active = selectedCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`flex items-center gap-1.5 px-3.5 py-2 rounded-2xl text-xs font-bold transition-all ${
                    active
                      ? 'bg-skyBrand-500 text-white shadow-sm'
                      : 'bg-skyBrand-50/60 border border-skyBrand-100 text-navyText-600 hover:border-skyBrand-300'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{cat.label}</span>
                </button>
              );
            })}
          </div>

          <div className="relative w-full md:w-64">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-skyBrand-500" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search tiffin, laundry..."
              className="w-full pl-9 pr-3 py-2 text-xs bg-skyBrand-50/60 border border-skyBrand-100 rounded-2xl text-navyText focus:outline-none focus:border-skyBrand-400 font-medium"
            />
          </div>
        </div>
      </div>

      {/* Services Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredServices.map((srv: any) => {
          const isSaved = savedIds.includes(srv.id);
          return (
            <div key={srv.id} className="serko-surface p-6 bg-white flex flex-col justify-between hover:border-skyBrand-200">
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    <span className="serko-pill bg-skyBrand-50 text-skyBrand-700 text-[10px] font-bold border border-skyBrand-100">
                      {srv.category?.replace('_', ' ')}
                    </span>
                    {srv.deliveryAvailable && (
                      <span className="serko-pill bg-emerald-50 text-emerald-700 text-[10px] font-bold border border-emerald-200">
                        <Truck className="w-3 h-3 text-emerald-500" /> Delivery
                      </span>
                    )}
                  </div>
                  <button
                    onClick={() => onToggleSave(srv.id)}
                    className={`p-2 rounded-xl border transition-colors ${
                      isSaved
                        ? 'bg-skyBrand-500 text-white border-skyBrand-500'
                        : 'border-skyBrand-100 text-navyText-400 hover:bg-skyBrand-50'
                    }`}
                    title={isSaved ? 'Remove bookmark' : 'Save bookmark'}
                  >
                    <Bookmark className={`w-3.5 h-3.5 ${isSaved ? 'fill-current' : ''}`} />
                  </button>
                </div>

                <div>
                  <h3 className="font-heading font-bold text-lg text-navyText mb-1 line-clamp-1">
                    {srv.name}
                  </h3>
                  <p className="text-xs text-navyText-500 leading-relaxed line-clamp-2 font-medium">
                    {srv.description}
                  </p>
                </div>

                <div className="flex items-center justify-between text-xs text-navyText-600 pt-1">
                  <div className="flex items-center gap-1">
                    <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                    <span className="font-bold text-navyText">{srv.hygieneRating || 4.8}</span>
                    <span className="text-navyText-400">(Hygiene Score)</span>
                  </div>
                  <span className="text-[11px] text-navyText-400 truncate max-w-[140px] font-medium">{srv.address}</span>
                </div>

                {srv.tags && (
                  <div className="flex flex-wrap gap-1 pt-1">
                    {srv.tags.map((t: string) => (
                      <span key={t} className="text-[10px] font-semibold text-navyText-600 bg-skyBrand-50 px-2 py-0.5 rounded-lg border border-skyBrand-100">
                        {t}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              {/* Price & Action Footer */}
              <div className="mt-5 pt-3 border-t border-skyBrand-50 flex items-center justify-between">
                <div>
                  <span className="text-[10px] text-navyText-400 uppercase font-bold block">Starts from</span>
                  <div className="flex items-baseline gap-0.5">
                    <span className="font-heading text-lg font-extrabold text-navyText">
                      ₹{srv.startingPrice?.toLocaleString('en-IN')}
                    </span>
                    <span className="text-[11px] text-navyText-500 font-medium">
                      {srv.category === ServiceCategory.TIFFIN_MEALS ? '/mo' : srv.category === ServiceCategory.LAUNDRY ? '/kg' : '/order'}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <a
                    href={`tel:${srv.contactNumber || '+919876543210'}`}
                    className="p-2.5 rounded-2xl border border-skyBrand-100 text-navyText-700 hover:bg-skyBrand-50 transition-colors shadow-sm"
                    title="Direct Phone Call"
                  >
                    <Phone className="w-4 h-4" />
                  </a>

                  <a
                    href={`https://wa.me/${(srv.contactNumber || '919876543210').replace(/[^0-9]/g, '')}?text=Hello%2C%20inquiry%20regarding%20${encodeURIComponent(srv.name)}%20via%20UrbanMate.`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-1.5 px-3.5 py-2 rounded-2xl bg-emerald-500 text-white text-xs font-bold hover:bg-emerald-600 transition-colors shadow-sm"
                  >
                    <MessageCircle className="w-3.5 h-3.5" />
                    <span>WhatsApp</span>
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
