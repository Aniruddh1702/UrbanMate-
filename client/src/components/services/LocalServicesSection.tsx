'use client';

import React, { useState, useEffect } from 'react';
import { ServiceListingDTO, ServiceCategory } from '@urbanmate/shared';
import { api } from '../../lib/api';
import SpatialCard from '../3d/SpatialCard';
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
  Tag,
  Star,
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
    contactNumber: '+91 98453 67890',
    startingPrice: 25,
    deliveryAvailable: true,
    isVerified: true,
    isActive: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'srv-5',
    providerId: 'provider-prints',
    name: 'Scholar Xerox, Spiral Binding & Plotter Prints',
    category: ServiceCategory.STATIONERY_PRINTING,
    description: 'High-speed B/W print (₹1/page), color project reports, thesis hard-binding, and engineering blueprint plotting. Send PDFs via WhatsApp for queue-less pickup.',
    cityId: 'city-blr',
    address: '3, College Cross, Near Forum Mall, Koramangala 8th Block, Bengaluru',
    location: { type: 'Point', coordinates: [77.6245, 12.9352] },
    contactNumber: '+91 98454 11223',
    startingPrice: 1,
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
        const data = await api.services.search();
        if (data && data.length > 0) {
          setServices(data);
        }
      } catch {
        // Fallback to SAMPLE_SERVICES
      }
    };
    fetchServices();
  }, []);

  const categories = [
    { id: 'all', label: 'All Services', icon: Star },
    { id: ServiceCategory.TIFFIN_MEALS, label: 'Dabba / Tiffin', icon: UtensilsCrossed },
    { id: ServiceCategory.LAUNDRY, label: 'Laundry', icon: Shirt },
    { id: ServiceCategory.WATER_CAN, label: '20L Water Cans', icon: Droplet },
    { id: ServiceCategory.PHARMACY, label: '24/7 Pharmacy', icon: HeartPulse },
    { id: ServiceCategory.STATIONERY_PRINTING, label: 'Printing & Xerox', icon: Printer },
  ];

  const filteredServices = services.filter((item) => {
    if (selectedCategory === 'all') return true;
    return item.category === selectedCategory;
  });

  return (
    <section id="services" className="py-14 bg-white border-t border-[#E9E3D5] scroll-mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center max-w-2xl mx-auto mb-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#E06D3B]/10 text-[#E06D3B] text-xs font-semibold mb-2">
            <Tag className="w-3.5 h-3.5" />
            Vetted Local Student Support
          </div>
          <h2 className="text-3xl font-extrabold text-[#1A1A1A] tracking-tight">
            Essential Student Services At Your Doorstep
          </h2>
          <p className="text-stone-600 text-sm mt-2">
            No more hunting for clean dabbas, 20L water cans, or midnight printers. Verified providers with fair student rates.
          </p>
        </div>

        {/* Category Tabs */}
        <div className="flex items-center justify-start sm:justify-center gap-2 overflow-x-auto pb-4 mb-8">
          {categories.map((cat) => {
            const Icon = cat.icon;
            const isSelected = selectedCategory === cat.id;
            return (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all border ${
                  isSelected
                    ? 'bg-[#0D4744] text-white border-[#0D4744] shadow-sm'
                    : 'bg-[#FBF9F5] text-stone-700 border-[#E9E3D5] hover:border-stone-400'
                }`}
              >
                <Icon className={`w-3.5 h-3.5 ${isSelected ? 'text-white' : 'text-[#0D4744]'}`} />
                {cat.label}
              </button>
            );
          })}
        </div>

        {/* Services Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredServices.map((service) => (
            <SpatialCard
              key={service.id}
              className="bg-[#FBF9F5] border border-[#E9E3D5] rounded-2xl p-5 flex flex-col justify-between hover:border-[#0D4744] transition-colors shadow-sm"
            >
              <div>
                {/* Top Badge & Price */}
                <div className="flex items-center justify-between mb-3">
                  <span className="flex items-center gap-1 text-[11px] font-semibold text-[#0D4744] bg-[#0D4744]/10 px-2.5 py-1 rounded-full">
                    <ShieldCheck className="w-3.5 h-3.5" />
                    Verified Provider
                  </span>
                  <div className="text-right">
                    <span className="text-[10px] text-stone-500 uppercase block">Starts at</span>
                    <span className="text-base font-extrabold text-[#1A1A1A]">
                      ₹{service.startingPrice}
                    </span>
                  </div>
                </div>

                {/* Title & Desc */}
                <h3 className="font-bold text-base text-[#1A1A1A] mb-1.5 leading-snug">
                  {service.name}
                </h3>
                <p className="text-xs text-stone-600 line-clamp-3 mb-4 leading-relaxed">
                  {service.description}
                </p>

                {/* Meta details */}
                <div className="space-y-1.5 text-xs text-stone-500 mb-4 bg-white/70 p-2.5 rounded-xl border border-[#E9E3D5]">
                  <div className="flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-[#E06D3B]" />
                    <span className="truncate">{service.address}</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-[#0D4744]" />
                    <span>Doorstep Delivery Available: {service.deliveryAvailable ? 'Yes' : 'Pickup Only'}</span>
                  </div>
                </div>
              </div>

              {/* Call / WhatsApp Action */}
              <div className="pt-2 flex items-center gap-2">
                <a
                  href={`tel:${service.contactNumber}`}
                  className="flex-1 py-2.5 px-3 bg-[#0D4744] hover:bg-[#093533] text-white text-xs font-bold rounded-xl flex items-center justify-center gap-2 shadow-sm transition-colors"
                >
                  <Phone className="w-3.5 h-3.5" />
                  <span>Call Provider</span>
                </a>
                <a
                  href={`https://wa.me/${service.contactNumber.replace(/[^0-9]/g, '')}?text=Hi,%20I%20am%20a%20student%20inquiring%20about%20${encodeURIComponent(service.name)}%20via%20UrbanMate`}
                  target="_blank"
                  rel="noreferrer"
                  className="px-3.5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl flex items-center justify-center gap-1.5 shadow-sm transition-colors"
                  title="WhatsApp Provider"
                >
                  <span>WhatsApp</span>
                </a>
              </div>
            </SpatialCard>
          ))}
        </div>
      </div>
    </section>
  );
}
