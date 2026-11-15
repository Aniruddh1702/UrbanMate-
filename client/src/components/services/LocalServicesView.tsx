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
  Search,
  CheckCircle2,
  Bike,
  ShieldCheck,
  Zap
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
      name: 'Annapurna Royal Thali & Student Mess',
      description: 'Hygienic pure-veg North & South Indian scholar meal plans. Fresh phulkas, seasonal sabzi, dal tadka, aromatic jeera rice & buttermilk delivered twice daily in insulated thermal carriers.',
      category: ServiceCategory.TIFFIN_MEALS,
      startingPrice: 2800,
      contactNumber: '+919876501234',
      deliveryAvailable: true,
      hygieneRating: 4.9,
      isVerified: true,
      address: 'Near Christ Back Gate, SG Palya Main',
      tags: ['North & South Indian', 'Pure Veg', '2 Meals/Day', 'Free Doorstep Delivery'],
    },
    {
      id: 'srv_2',
      name: 'EcoPress Student Valet Laundry & Dry Cleaners',
      description: 'Smart student laundry pickup with 24-hour guaranteed turnaround. Weight-based wash, steam press, and hygienic fold with hypoallergenic anti-bacterial detergent.',
      category: ServiceCategory.LAUNDRY,
      startingPrice: 65,
      contactNumber: '+919876505678',
      deliveryAvailable: true,
      hygieneRating: 4.8,
      isVerified: true,
      address: '1st Cross, Tavarekere Main Road',
      tags: ['Wash & Steam Press', 'Doorstep Pickup', '₹65/kg', '24hr Delivery'],
    },
    {
      id: 'srv_3',
      name: 'Himalayan AquaPure 20L Certified Mineral Water',
      description: 'Scheduled weekly delivery of sanitized 20-Litre ISI-certified drinking water cans directly to hostel rooms and PG floors without staircase surcharges.',
      category: ServiceCategory.WATER_CAN,
      startingPrice: 50,
      contactNumber: '+919876509988',
      deliveryAvailable: true,
      hygieneRating: 5.0,
      isVerified: true,
      address: 'Koramangala 8th Block Feeder',
      tags: ['Sanitized Cans', 'Doorstep Room Delivery', '₹50/Can', 'Quick Replenish'],
    },
    {
      id: 'srv_4',
      name: 'CampusCare 24/7 Night Apothecary & Health Kit',
      description: '24-Hour registered pharmacy stocked with scholar medical essentials, ORS hydration, fever relief, exam stress remedies, first aid supplies and express hostel gate drop.',
      category: ServiceCategory.PHARMACY,
      startingPrice: 40,
      contactNumber: '+919876503322',
      deliveryAvailable: true,
      hygieneRating: 4.9,
      isVerified: true,
      address: 'Opposite Christ Gate 1, Hosur Main Road',
      tags: ['24/7 Night Delivery', 'First Aid Kits', 'Prescription WhatsApp Drop'],
    },
    {
      id: 'srv_5',
      name: 'PlotterCraft Academic Binding & Print Lab',
      description: 'High-speed project report printing, dissertation spiral & leather hard-cover binding, and architectural blueprint plotting. Send PDFs via WhatsApp for zero-queue collection.',
      category: ServiceCategory.STATIONERY_PRINTING,
      startingPrice: 2,
      contactNumber: '+919876507744',
      deliveryAvailable: false,
      hygieneRating: 4.7,
      isVerified: true,
      address: 'Bhavani Nagar, Behind Christ University',
      tags: ['Thesis Hard Binding', 'Plotter Printing', '₹2/page Print', 'WhatsApp Queue-Skip'],
    },
    {
      id: 'srv_6',
      name: 'NammaPedal Campus E-Cycle Docks',
      description: 'Dockless electric campus cycles for instant transit between library, SG Palya hostels, and Dairy Circle metro station. Unlock via smartphone QR code.',
      category: ServiceCategory.ROOM_CLEANING,
      startingPrice: 299,
      contactNumber: '+919876508811',
      deliveryAvailable: true,
      hygieneRating: 5.0,
      isVerified: true,
      address: 'Multiple Docks around Christ Gate 1, 2, and SG Palya Main',
      tags: ['Electric Cycles', 'Campus Docks', '₹299 Monthly Pass', 'QR Unlock'],
    },
  ];

  const servicesToDisplay = initialServices && initialServices.length > 0 ? initialServices : defaultServices;

  const categories = [
    { id: 'all', label: 'All Provisions', icon: Zap },
    { id: ServiceCategory.TIFFIN_MEALS, label: 'Meal Passes & Mess', icon: UtensilsCrossed },
    { id: ServiceCategory.LAUNDRY, label: 'Eco Laundry', icon: Shirt },
    { id: ServiceCategory.WATER_CAN, label: 'Aqua Supply', icon: Droplet },
    { id: ServiceCategory.PHARMACY, label: 'Campus Apothecary', icon: Pill },
    { id: ServiceCategory.STATIONERY_PRINTING, label: 'Academic Prints', icon: Printer },
  ];

  const filteredServices = servicesToDisplay.filter((srv) => {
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
      {/* Search & Filter Header Bar */}
      <div className="bg-white rounded-2xl border border-skyBrand-100 shadow-sm p-5 sm:p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="font-heading text-xl font-bold text-navyText">
              Campus Concierge & Daily Student Provisions
            </h2>
            <p className="text-xs text-navyText-400 font-medium">
              Vetted local student essentials with doorstep hostel room delivery
            </p>
          </div>

          <div className="relative w-full sm:w-72">
            <Search className="w-4 h-4 text-skyBrand-500 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search tiffin, laundry, water, print..."
              className="w-full pl-9 pr-3 py-2 rounded-xl border border-skyBrand-100 bg-skyBrand-50/30 text-xs text-navyText font-medium focus:border-skyBrand-500 focus:outline-none"
            />
          </div>
        </div>

        {/* Categories Bar */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar">
          {categories.map((cat) => {
            const Icon = cat.icon;
            const isSelected = selectedCategory === cat.id;
            return (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
                  isSelected
                    ? 'bg-skyBrand-500 text-white shadow-xs'
                    : 'bg-skyBrand-50/70 text-navyText-600 hover:bg-skyBrand-100'
                }`}
              >
                <Icon className={`w-3.5 h-3.5 ${isSelected ? 'text-white' : 'text-skyBrand-500'}`} />
                <span>{cat.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Services Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filteredServices.map((service) => {
          const isSaved = savedIds.includes(service.id);
          const priceLabel = 
            service.category === ServiceCategory.TIFFIN_MEALS 
              ? `₹${service.startingPrice.toLocaleString('en-IN')}/mo`
              : service.category === ServiceCategory.LAUNDRY
              ? `₹${service.startingPrice}/kg`
              : service.category === ServiceCategory.WATER_CAN
              ? `₹${service.startingPrice}/can`
              : `from ₹${service.startingPrice}`;

          return (
            <div
              key={service.id}
              className="bg-white rounded-2xl border border-skyBrand-100 shadow-sm hover:border-skyBrand-300 hover:shadow-sky-soft transition-all duration-200 p-5 flex flex-col justify-between space-y-4"
            >
              <div className="space-y-2.5">
                {/* Header row */}
                <div className="flex items-start justify-between gap-2">
                  <span className="px-2 py-0.5 rounded-md text-[9px] font-bold uppercase tracking-wider bg-skyBrand-50 text-skyBrand-700 border border-skyBrand-100">
                    {service.category?.replace(/_/g, ' ')}
                  </span>

                  <div className="flex items-center gap-1">
                    {service.hygieneRating && (
                      <span className="flex items-center gap-1 bg-amber-50 px-1.5 py-0.5 rounded text-[10px] font-extrabold text-amber-700 border border-amber-200">
                        <Star className="w-2.5 h-2.5 fill-amber-400 text-amber-400" />
                        <span>{service.hygieneRating}</span>
                      </span>
                    )}

                    <button
                      onClick={() => onToggleSave(service.id)}
                      className={`w-7 h-7 rounded-lg flex items-center justify-center transition-all ${
                        isSaved ? 'bg-skyBrand-500 text-white' : 'bg-skyBrand-50 text-navyText-600 hover:bg-skyBrand-100'
                      }`}
                      title={isSaved ? 'Remove bookmark' : 'Bookmark service'}
                    >
                      <Bookmark className={`w-3.5 h-3.5 ${isSaved ? 'fill-current' : ''}`} />
                    </button>
                  </div>
                </div>

                <div>
                  <h3 className="font-heading font-bold text-base text-navyText">
                    {service.name}
                  </h3>
                  <p className="text-xs text-navyText-500 font-medium line-clamp-3 mt-1 leading-relaxed">
                    {service.description}
                  </p>
                </div>

                {/* Service Tag chips */}
                {(service as any).tags && (
                  <div className="flex flex-wrap gap-1 pt-1">
                    {(service as any).tags.map((tag: string, i: number) => (
                      <span
                        key={i}
                        className="text-[10px] font-semibold text-navyText-600 bg-skyBrand-50/60 px-2 py-0.5 rounded border border-skyBrand-100/70"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              {/* Bottom Price & Order Actions */}
              <div className="pt-3 border-t border-skyBrand-50 flex items-center justify-between gap-2">
                <div>
                  <span className="font-heading text-base font-extrabold text-navyText">
                    {priceLabel}
                  </span>
                  <span className="block text-[9px] text-emerald-600 font-bold">
                    {service.deliveryAvailable ? '✓ Hostel Doorstep Delivery' : '• Counter Pickup'}
                  </span>
                </div>

                <a
                  href={`https://wa.me/${service.contactNumber?.replace(/[^0-9]/g, '') || '919876501234'}?text=${encodeURIComponent(
                    `Hi, I found ${service.name} on UrbanMate. I would like to inquire/order.`
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-3.5 py-1.5 bg-emerald-500 hover:bg-emerald-600 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-xs transition-colors"
                >
                  <MessageCircle className="w-3.5 h-3.5" />
                  <span>Order Now</span>
                </a>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
