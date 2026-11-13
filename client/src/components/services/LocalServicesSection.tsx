'use client';

import React, { useState, useEffect } from 'react';
import { ServiceListingDTO, ServiceCategory } from '@urbanmate/shared';
import { api } from '../../lib/api';
import {
  UtensilsCrossed,
  Shirt,
  Droplet,
  HeartPulse,
  Printer,
  Phone,
  Clock,
  MapPin,
  ShieldCheck,
  Star,
  Zap,
} from 'lucide-react';

const SAMPLE_SERVICES: ServiceListingDTO[] = [
  {
    id: 'srv-1',
    providerId: 'provider-annapurna',
    name: 'Annapurna Ghar Ka Khana (Student Dabba)',
    category: ServiceCategory.TIFFIN_MEALS,
    description: 'Freshly prepared home-style 4-compartment lunch and dinner thalis (4 rotis, seasonal sabzi, dal, rice, salad). Monthly subscriptions & single trial meals available.',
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
    name: 'CampusWash Student Express Laundry',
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
    name: 'Bisleri & AquaPure 20L Water Can Express',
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
    name: 'CampusCare 24/7 Night Pharmacy & First Aid',
    category: ServiceCategory.PHARMACY,
    description: 'Night pharmacy delivering ORS, fever relief, band-aids, prescribed medicines, and personal hygiene essentials directly to hostel gates after hours.',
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
    name: 'SuperFast Xerox, Spiral Binding & Lab Records',
    category: ServiceCategory.STATIONERY_PRINTING,
    description: 'High-speed B&W / Color thesis printing, project spiral binding, and last-minute lab manual copying. WhatsApp your PDF for pickup in 5 minutes.',
    cityId: 'city-blr',
    address: 'Gate 2 Commercial Lane, Dairy Circle, Bengaluru',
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
    { id: 'all', label: 'ALL_FACILITIES' },
    { id: ServiceCategory.TIFFIN_MEALS, label: 'TIFFIN_DABBA' },
    { id: ServiceCategory.LAUNDRY, label: 'EXPRESS_LAUNDRY' },
    { id: ServiceCategory.WATER_CAN, label: '20L_WATER' },
    { id: ServiceCategory.PHARMACY, label: 'NIGHT_PHARMACY' },
    { id: ServiceCategory.STATIONERY_PRINTING, label: 'PRINTING_XEROX' },
  ];

  const filteredServices = services.filter((item) => {
    if (selectedCategory === 'all') return true;
    return item.category === selectedCategory;
  });

  return (
    <section id="services" className="py-8 bg-[#090A0D] text-steel-100 font-sans border-t border-surface-border">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-6 gap-4 border-b border-surface-border pb-4">
          <div>
            <div className="flex items-center gap-2 font-mono text-[11px] text-signal-amber mb-1 uppercase tracking-wider">
              <Zap className="w-3.5 h-3.5" />
              <span>LOCAL_SUPPORT_INFRASTRUCTURE // BENGALURU</span>
            </div>
            <h2 className="text-xl font-semibold tracking-tight text-white">
              Verified Daily Student Services
            </h2>
            <p className="text-xs text-steel-400 mt-1">
              Direct contacts for home-style tiffins, hostel laundry, 20L water cans, and night pharmacy.
            </p>
          </div>

          {/* Categories Tab Strip */}
          <div className="flex items-center gap-1.5 overflow-x-auto font-mono text-xs">
            {categories.map((cat) => {
              const isSelected = selectedCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`px-2.5 py-1.5 border transition-colors shrink-0 text-[11px] ${
                    isSelected
                      ? 'bg-signal-amber text-obsidian-950 font-bold border-signal-amber'
                      : 'bg-[#0C0E14] border-surface-border text-steel-400 hover:text-white hover:border-steel-600'
                  }`}
                >
                  {cat.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Services Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredServices.map((service) => (
            <div
              key={service.id}
              className="terminal-card border border-surface-border bg-surface-raised p-4 rounded-sm flex flex-col justify-between space-y-3"
            >
              <div>
                <div className="flex items-center justify-between mb-2 font-mono text-[10px]">
                  <span className="flex items-center gap-1 text-signal-emerald">
                    <ShieldCheck className="w-3 h-3" />
                    <span>AUDITED_VENDOR</span>
                  </span>
                  <span className="text-white font-tabular font-semibold">
                    STARTS ₹{service.startingPrice}
                  </span>
                </div>

                <h3 className="font-semibold text-sm text-white font-sans leading-snug">
                  {service.name}
                </h3>
                <p className="text-xs text-steel-400 mt-1 line-clamp-2 leading-relaxed">
                  {service.description}
                </p>

                <div className="mt-3 p-2 border border-surface-border bg-[#0C0E14] text-[11px] font-mono text-steel-400 space-y-1">
                  <div className="flex items-center gap-1.5 truncate">
                    <MapPin className="w-3 h-3 text-signal-amber shrink-0" />
                    <span className="truncate">{service.address}</span>
                  </div>
                  <div className="flex items-center gap-1.5 text-steel-500">
                    <Clock className="w-3 h-3 text-signal-cyan shrink-0" />
                    <span>DELIVERY: {service.deliveryAvailable ? 'DOORSTEP_READY' : 'STORE_PICKUP_ONLY'}</span>
                  </div>
                </div>
              </div>

              {/* Action Controls */}
              <div className="pt-2 border-t border-surface-border flex items-center gap-2 font-mono text-xs">
                <a
                  href={`tel:${service.contactNumber}`}
                  className="flex-1 py-1.5 px-3 bg-surface-overlay hover:bg-surface-subtle border border-surface-border hover:border-steel-500 text-steel-200 text-center transition-colors flex items-center justify-center gap-1.5"
                >
                  <Phone className="w-3.5 h-3.5 text-signal-emerald" />
                  <span>CALL</span>
                </a>
                <a
                  href={`https://wa.me/${service.contactNumber.replace(/[^0-9]/g, '')}?text=Hi,%20I%20am%20a%20student%20inquiring%20about%20${encodeURIComponent(service.name)}%20via%20UrbanMate`}
                  target="_blank"
                  rel="noreferrer"
                  className="px-3 py-1.5 bg-signal-emerald/20 hover:bg-signal-emerald/30 border border-signal-emerald/40 text-signal-emerald font-semibold transition-colors flex items-center gap-1"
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
