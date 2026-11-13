'use client';

import React, { useState, useEffect } from 'react';
import { ServiceListingDTO, ServiceCategory } from '@urbanmate/shared';
import { api } from '../../lib/api';
import {
  Crown,
  Phone,
  Clock,
  MapPin,
  ShieldCheck,
  Star,
  Sparkles,
  Award,
} from 'lucide-react';

const SAMPLE_SERVICES: ServiceListingDTO[] = [
  {
    id: 'srv-1',
    providerId: 'provider-annapurna',
    name: 'Annapurna Royal Dining (Artisanal Student Dabba)',
    category: ServiceCategory.TIFFIN_MEALS,
    description: 'Freshly prepared home-style 4-compartment lunch and dinner thalis (4 ghee rotis, seasonal sabzi, dal tadka, jeera rice, salad). Monthly subscriptions & single trial meals available.',
    cityId: 'city-blr',
    address: 'Shop 4, Near Jyoti Nivas College Road, Koramangala, Bengaluru',
    location: { type: 'Point', coordinates: [77.6245, 12.9352] },
    contactNumber: '+91 98450 12345',
    startingPrice: 80,
    deliveryAvailable: true,
    isVerified: true,
    isActive: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'srv-2',
    providerId: 'provider-washkart',
    name: 'CampusWash Valet Student Laundry',
    category: ServiceCategory.LAUNDRY,
    description: 'Weight-based student laundry (₹59/kg wash + steam iron). Free hostel doorstep pick-up & next-day delivery. Special delicate fabric care.',
    cityId: 'city-blr',
    address: '12, 1st Main, Tavarekere Main Rd, SG Palya, Bengaluru',
    location: { type: 'Point', coordinates: [77.6085, 12.9341] },
    contactNumber: '+91 98451 98765',
    startingPrice: 59,
    deliveryAvailable: true,
    isVerified: true,
    isActive: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'srv-3',
    providerId: 'provider-jal',
    name: 'AquaPure Sealed 20L Water Can Delivery',
    category: ServiceCategory.WATER_CAN,
    description: 'Hygienic sealed 20-litre RO purified drinking water cans delivered right inside your PG/flat up to 4th floor without lift charges.',
    cityId: 'city-blr',
    address: 'Near Agara Lake Junction, HSR Sector 1, Bengaluru',
    location: { type: 'Point', coordinates: [77.6412, 12.9121] },
    contactNumber: '+91 98452 45678',
    startingPrice: 40,
    deliveryAvailable: true,
    isVerified: true,
    isActive: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'srv-4',
    providerId: 'provider-meds',
    name: 'CampusCare 24/7 Night Apothecary & Pharmacy',
    category: ServiceCategory.PHARMACY,
    description: 'Night apothecary delivering emergency relief, first-aid, prescribed medications, and personal care essentials directly to campus gates after hours.',
    cityId: 'city-blr',
    address: 'Opposite Pillar 45, Hosur Main Rd, Bengaluru',
    location: { type: 'Point', coordinates: [77.6085, 12.9341] },
    contactNumber: '+91 98453 78901',
    startingPrice: 30,
    deliveryAvailable: true,
    isVerified: true,
    isActive: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'srv-5',
    providerId: 'provider-print',
    name: 'Imperial Academic Printing & Binding Press',
    category: ServiceCategory.STATIONERY_PRINTING,
    description: 'High-speed B&W / Color thesis printing, project spiral binding, and last-minute lab manual copying. WhatsApp your PDF for pickup in 5 minutes.',
    cityId: 'city-blr',
    address: 'Portal 2 Commercial Lane, Dairy Circle, Bengaluru',
    location: { type: 'Point', coordinates: [77.6012, 12.9367] },
    contactNumber: '+91 98454 23456',
    startingPrice: 2,
    deliveryAvailable: false,
    isVerified: true,
    isActive: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
];

export default function LocalServicesSection() {
  const [services, setServices] = useState<ServiceListingDTO[]>(SAMPLE_SERVICES);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');

  useEffect(() => {
    const fetchServices = async () => {
      try {
        const res = await api.services.search();
        if (res && res.length > 0) {
          setServices(res);
        }
      } catch (e) {
        // Fallback
      }
    };
    fetchServices();
  }, []);

  const categories = [
    { id: 'all', label: 'ALL PROVISIONS' },
    { id: ServiceCategory.TIFFIN_MEALS, label: 'ARTISANAL TIFFIN' },
    { id: ServiceCategory.LAUNDRY, label: 'VALET LAUNDRY' },
    { id: ServiceCategory.WATER_CAN, label: 'PURIFIED WATER' },
    { id: ServiceCategory.PHARMACY, label: 'NIGHT APOTHECARY' },
    { id: ServiceCategory.STATIONERY_PRINTING, label: 'PRINTING PRESS' },
  ];

  const filteredServices = services.filter((item) => {
    if (selectedCategory === 'all') return true;
    return item.category === selectedCategory;
  });

  return (
    <section id="services" className="py-8 bg-[#060910] text-[#F8F6F2] font-sans border-t border-gold-DEFAULT/20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 gap-4 border-b border-gold-DEFAULT/25 pb-5">
          <div>
            <div className="flex items-center gap-2 font-display text-[11px] text-gold-DEFAULT mb-1 uppercase tracking-widest">
              <Sparkles className="w-4 h-4" />
              <span>COLLEGIATE PROVISIONS // VERIFIED INFRASTRUCTURE</span>
            </div>
            <h2 className="text-2xl font-serif font-bold tracking-tight text-white">
              Bespoke Daily Student Services
            </h2>
            <p className="font-serif-italic text-xs text-gold-200/90 mt-1">
              Curated home-style dining, valet laundry pickups, pure mineral water, and round-the-clock medical care.
            </p>
          </div>

          {/* Categories Tab Strip */}
          <div className="flex items-center gap-2 overflow-x-auto font-display text-xs">
            {categories.map((cat) => {
              const isSelected = selectedCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`px-3 py-1.5 border transition-all shrink-0 rounded-sm text-[10px] ${
                    isSelected
                      ? 'btn-gold shadow-sm font-bold'
                      : 'bg-[#0C121E] border-gold-DEFAULT/25 text-steel-400 hover:text-gold-200 hover:border-gold-DEFAULT/50'
                  }`}
                >
                  {cat.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Services Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredServices.map((service) => (
            <div
              key={service.id}
              className="border border-gold-DEFAULT/25 bg-[#0C121E] p-5 rounded-sm shadow-royal-card flex flex-col justify-between space-y-4 hover:border-gold-DEFAULT/50 transition-all"
            >
              <div>
                <div className="flex items-center justify-between mb-2 text-[10px] font-display">
                  <span className="flex items-center gap-1 text-gold-DEFAULT">
                    <Crown className="w-3.5 h-3.5" />
                    <span>SOVEREIGN VETTED</span>
                  </span>
                  <span className="text-white font-tabular font-bold">
                    STARTS ₹{service.startingPrice}
                  </span>
                </div>

                <h3 className="font-serif font-bold text-base text-white leading-snug">
                  {service.name}
                </h3>
                <p className="font-serif-italic text-xs text-steel-400 mt-1 line-clamp-2 leading-relaxed">
                  {service.description}
                </p>

                <div className="mt-4 p-2.5 border border-gold-DEFAULT/20 bg-[#080D15] text-xs font-serif text-gold-200 space-y-1 rounded-sm">
                  <div className="flex items-center gap-1.5 truncate">
                    <MapPin className="w-3.5 h-3.5 text-gold-DEFAULT shrink-0" />
                    <span className="truncate">{service.address}</span>
                  </div>
                  <div className="flex items-center gap-1.5 text-steel-400">
                    <Clock className="w-3.5 h-3.5 text-gold-DEFAULT shrink-0" />
                    <span>Doorstep Dispatch: {service.deliveryAvailable ? 'Available to Campus Room' : 'Portal Counter Pickup'}</span>
                  </div>
                </div>
              </div>

              {/* Action Controls */}
              <div className="pt-3 border-t border-gold-DEFAULT/20 flex items-center gap-2 font-serif text-xs">
                <a
                  href={`tel:${service.contactNumber}`}
                  className="flex-1 py-2 px-3 border border-gold-DEFAULT/30 hover:border-gold-DEFAULT text-gold-200 hover:text-white text-center transition-colors flex items-center justify-center gap-1.5 rounded-sm"
                >
                  <Phone className="w-3.5 h-3.5 text-gold-DEFAULT" />
                  <span>Call Provider</span>
                </a>
                <a
                  href={`https://wa.me/${service.contactNumber.replace(/[^0-9]/g, '')}?text=Salutations,%20I%20am%20inquiring%20about%20${encodeURIComponent(service.name)}%20via%20UrbanMate.`}
                  target="_blank"
                  rel="noreferrer"
                  className="px-4 py-2 btn-gold rounded-sm flex items-center gap-1 text-xs"
                >
                  <span>WHATSAPP</span>
                </a>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
