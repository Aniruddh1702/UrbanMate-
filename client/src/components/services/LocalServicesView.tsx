'use client';

import React, { useState, useMemo } from 'react';
import { 
  UtensilsCrossed, 
  Shirt, 
  Droplet, 
  Pill, 
  Printer, 
  Phone, 
  MessageCircle, 
  Star, 
  Bookmark, 
  Search,
  CheckCircle2,
  Sparkles,
  Zap,
  MapPin,
  Clock,
  Check,
  ChevronDown
} from 'lucide-react';
import { ServiceListingDTO, ServiceCategory } from '@urbanmate/shared';

interface LocalServicesViewProps {
  initialServices: ServiceListingDTO[];
  savedIds: string[];
  onToggleSave: (id: string) => void;
}

export const ALL_DAILY_FACILITY_SERVICES = [
  // 1. MEAL PASSES & MESS (TIFFIN_MEALS) - 4 OPTIONS
  {
    id: 'srv_tiffin_1',
    name: 'Annapurna Royal Thali & Student Mess',
    description: 'Hygienic pure-veg North & South Indian scholar meal plans. Fresh hot phulkas, seasonal sabzi, dal tadka, jeera rice & chilled buttermilk delivered twice daily in thermal vacuum insulated boxes.',
    category: ServiceCategory.TIFFIN_MEALS,
    startingPrice: 2800,
    contactNumber: '+919876501234',
    deliveryAvailable: true,
    hygieneRating: 4.9,
    isVerified: true,
    address: 'Near Christ Back Gate, SG Palya Main Road',
    tags: ['North & South Indian', 'Pure Veg', '2 Meals/Day', 'Free Doorstep Delivery'],
  },
  {
    id: 'srv_tiffin_2',
    name: 'Mother’s Kitchen Homestyle Dabba Service',
    description: 'Light home-cooked meals prepared with minimal oil and zero artificial additives. Flexible pause-resume meal policy for students visiting hometown on weekends.',
    category: ServiceCategory.TIFFIN_MEALS,
    startingPrice: 2600,
    contactNumber: '+919876501235',
    deliveryAvailable: true,
    hygieneRating: 4.8,
    isVerified: true,
    address: '4th Cross, Tavarekere Main Road',
    tags: ['Low Oil Homestyle', 'Pure Veg & Jain Options', 'Flexible Pause Policy', 'Doorstep Drop'],
  },
  {
    id: 'srv_tiffin_3',
    name: 'Red Chillies Student Protein & Non-Veg Mess',
    description: 'High-protein diet boxes tailored for students and gym-goers. Includes tender chicken curries 4 days a week, boiled eggs, multigrain rotis, fresh sprouts, and salad bowls.',
    category: ServiceCategory.TIFFIN_MEALS,
    startingPrice: 3400,
    contactNumber: '+919876501236',
    deliveryAvailable: true,
    hygieneRating: 4.7,
    isVerified: true,
    address: '1st Block Koramangala (Opposite Forum)',
    tags: ['High Protein Non-Veg', 'Chicken 4x Week', 'Egg Specials', 'Insulated Casserole'],
  },
  {
    id: 'srv_tiffin_4',
    name: 'Dakshin Swad Authentic South Indian Mess',
    description: 'Traditional Karnataka & Kerala student mess serving steaming hot parottas, unlimited Sambar, Rasam, Palya, curd, and special Kerala roasted chicken/fish on Wednesdays & Sundays.',
    category: ServiceCategory.TIFFIN_MEALS,
    startingPrice: 2400,
    contactNumber: '+919876501237',
    deliveryAvailable: true,
    hygieneRating: 4.8,
    isVerified: true,
    address: 'Bhavani Nagar Main Road (Near Gate 1)',
    tags: ['Authentic South Indian', 'Kerala & Udupi Specials', 'Unlimited Curd', 'Student Discount'],
  },

  // 2. ECO LAUNDRY & DRY CLEANING (LAUNDRY) - 4 OPTIONS
  {
    id: 'srv_laundry_1',
    name: 'EcoPress Student Valet Laundry & Dry Cleaners',
    description: 'Smart student laundry pickup with 24-hour guaranteed turnaround. Weight-based wash, steam press, and hygienic fold with hypoallergenic anti-bacterial detergent.',
    category: ServiceCategory.LAUNDRY,
    startingPrice: 65,
    contactNumber: '+919876505678',
    deliveryAvailable: true,
    hygieneRating: 4.8,
    isVerified: true,
    address: '1st Cross, Tavarekere Main Road',
    tags: ['Wash & Steam Press', 'Doorstep Room Pickup', '₹65/kg', '24hr Turnaround'],
  },
  {
    id: 'srv_laundry_2',
    name: 'SpinXpress SuperFast 6-Hour Wash & Fold',
    description: 'Emergency same-day express wash and tumble dry for presentations and weekend laundry crises. Sanitized German drum washers with automated SMS tracking.',
    category: ServiceCategory.LAUNDRY,
    startingPrice: 85,
    contactNumber: '+919876505679',
    deliveryAvailable: true,
    hygieneRating: 4.9,
    isVerified: true,
    address: 'SG Palya Main Road (Near Gate 2)',
    tags: ['6-Hour Express', 'Tumble Dry & Fold', 'Individual Washer Cycles', 'Free Campus Bag'],
  },
  {
    id: 'srv_laundry_3',
    name: 'The Scholar White Shirt & Blazer Dry Cleaners',
    description: 'Formal wear specialists for college uniform shirts, lab coats, university blazers, suits, and curtains. German steam iron finish on hangers.',
    category: ServiceCategory.LAUNDRY,
    startingPrice: 120,
    contactNumber: '+919876505680',
    deliveryAvailable: true,
    hygieneRating: 4.7,
    isVerified: true,
    address: '80 Feet Road, Koramangala 4th Block',
    tags: ['Blazers & Lab Coats', 'Starch Press', 'Hanger Delivery', 'Zero Fabric Damage'],
  },
  {
    id: 'srv_laundry_4',
    name: 'BudgetKip Monthly Student Laundry Bag',
    description: 'Subscription monthly wash plans for hostellers. Includes up to 30 kg per month with twice-a-week scheduled room door collection and return.',
    category: ServiceCategory.LAUNDRY,
    startingPrice: 1200,
    contactNumber: '+919876505681',
    deliveryAvailable: true,
    hygieneRating: 4.6,
    isVerified: true,
    address: 'Christ Gate 1 Feeder Point, SG Palya',
    tags: ['30kg Monthly Plan', 'Twice-Weekly Pickup', 'Hostel Locker Drop', 'Zero Lost Guarantee'],
  },

  // 3. AQUA SUPPLY (WATER_CAN) - 4 OPTIONS
  {
    id: 'srv_water_1',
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
    id: 'srv_water_2',
    name: 'Bisleri Direct Student Campus Hydration',
    description: 'Official 20-Litre tamper-proof sealed Bisleri mineral water cans delivered directly inside your room. Includes free manual tap dispenser for semester subscribers.',
    category: ServiceCategory.WATER_CAN,
    startingPrice: 80,
    contactNumber: '+919876509989',
    deliveryAvailable: true,
    hygieneRating: 4.9,
    isVerified: true,
    address: 'SG Palya Depot, Near Christ Gate 1',
    tags: ['100% Sealed Bisleri', 'Free Manual Dispenser', 'Floor Delivery Included', 'Instant Replacement'],
  },
  {
    id: 'srv_water_3',
    name: 'Kinley RO Pure Double Filtered Cans',
    description: 'Reverse osmosis purified drinking water tested daily for optimal TDS (100–120 ppm). Fast 30-minute delivery via WhatsApp ping.',
    category: ServiceCategory.WATER_CAN,
    startingPrice: 45,
    contactNumber: '+919876509990',
    deliveryAvailable: true,
    hygieneRating: 4.7,
    isVerified: true,
    address: 'Bhavani Nagar 3rd Cross',
    tags: ['TDS 110 Tested', '30-Min Fast Drop', '₹45/Can', 'Empty Can Deposit ₹150'],
  },
  {
    id: 'srv_water_4',
    name: 'Aquafina 20L Mineral Reserve & Electric Pump Service',
    description: 'Premium sanitized cans paired with rechargeable USB automatic electric drinking water pumps. Flexible alternate-day scheduled subscriptions.',
    category: ServiceCategory.WATER_CAN,
    startingPrice: 75,
    contactNumber: '+919876509991',
    deliveryAvailable: true,
    hygieneRating: 4.8,
    isVerified: true,
    address: 'Tavarekere Bus Depot Enclave',
    tags: ['Rechargeable Pump Bundles', 'Regular Floor Drop', 'Zero Leak Cans', 'Subscription Discounts'],
  },

  // 4. ROOM CLEANING & DEEP SANITATION (ROOM_CLEANING) - 4 OPTIONS
  {
    id: 'srv_clean_1',
    name: 'CampusClean Room Valet & Sanitation Hub',
    description: 'Weekly and fortnightly student room cleaning service. Includes floor scrubbing, dust removal, study desk vacuuming, and complete washroom chemical descaling.',
    category: ServiceCategory.ROOM_CLEANING,
    startingPrice: 249,
    contactNumber: '+919876508811',
    deliveryAvailable: true,
    hygieneRating: 4.9,
    isVerified: true,
    address: 'SG Palya Hub (Near Gate 2)',
    tags: ['Floor Deep Scrub', 'Washroom Descaling', 'Study Desk Sanitized', 'Female/Male Staff Available'],
  },
  {
    id: 'srv_clean_2',
    name: 'SparkleStay Bi-Weekly PG Cleaning Subscription',
    description: 'Regular scheduled cleaning twice a week for shared student flats and private rooms. Bed linen changing, balcony cleaning, and trash clearance.',
    category: ServiceCategory.ROOM_CLEANING,
    startingPrice: 799,
    contactNumber: '+919876508812',
    deliveryAvailable: true,
    hygieneRating: 4.8,
    isVerified: true,
    address: 'Tavarekere 1st Main Road',
    tags: ['Bi-Weekly Visits', 'Linen Change', 'Eco Cleaners', 'Student ID 10% Off'],
  },
  {
    id: 'srv_clean_3',
    name: 'HostelCare Move-in & Move-out Deep Scrub',
    description: 'Comprehensive end-of-semester or fresher move-in deep cleaning. Eliminates stubborn stains, spider webs, mattress steam sanitization, and mirror polishing.',
    category: ServiceCategory.ROOM_CLEANING,
    startingPrice: 599,
    contactNumber: '+919876508813',
    deliveryAvailable: true,
    hygieneRating: 4.9,
    isVerified: true,
    address: 'Koramangala 1st Block',
    tags: ['Move-in/Out Clean', 'Mattress Sanitized', 'Cupboards Dusted', 'Same Day Slot'],
  },
  {
    id: 'srv_clean_4',
    name: 'QuickMop Express 30-Min Room Tidy',
    description: 'Fast express surface dusting, sweeping, mopping with disinfectant, and bathroom cleaning before surprise parent visits or hostel inspections.',
    category: ServiceCategory.ROOM_CLEANING,
    startingPrice: 149,
    contactNumber: '+919876508814',
    deliveryAvailable: true,
    hygieneRating: 4.7,
    isVerified: true,
    address: 'Bhavani Nagar Central Corridor',
    tags: ['30-Min Express', 'Instant Slot Booking', 'Disinfectant Mopping', 'Inspection Ready'],
  },

  // 5. CAMPUS APOTHECARY & PHARMACY (PHARMACY) - 4 OPTIONS
  {
    id: 'srv_pharm_1',
    name: 'CampusCare 24/7 Night Apothecary & Health Kit',
    description: '24-Hour registered pharmacy stocked with scholar medical essentials, ORS hydration, fever relief, exam stress remedies, first aid supplies and express hostel gate drop.',
    category: ServiceCategory.PHARMACY,
    startingPrice: 40,
    contactNumber: '+919876503322',
    deliveryAvailable: true,
    hygieneRating: 4.9,
    isVerified: true,
    address: 'Opposite Christ Gate 1, Hosur Main Road',
    tags: ['24/7 Night Delivery', 'First Aid Kits', 'Prescription WhatsApp Drop', 'ORS & Vitamins'],
  },
  {
    id: 'srv_pharm_2',
    name: 'MedPlus Student Health & Wellness Hub',
    description: 'Licensed pharmacist with 20% flat discount on daily student medicines, cough syrups, pain sprays, band-aids, and female hygiene care.',
    category: ServiceCategory.PHARMACY,
    startingPrice: 30,
    contactNumber: '+919876503323',
    deliveryAvailable: true,
    hygieneRating: 4.8,
    isVerified: true,
    address: 'SG Palya Main Road (Near Gate 2)',
    tags: ['Flat 20% Discount', 'Sanitary Care Kits', 'Digital Thermometers', 'Fast Gate Drop'],
  },
  {
    id: 'srv_pharm_3',
    name: 'Apollo Pharmacy Express Campus Wing',
    description: 'Authentic prescription medications, protein supplements, multi-vitamins, eye drops, and antiseptic ointments with 15-minute delivery to SG Palya hostels.',
    category: ServiceCategory.PHARMACY,
    startingPrice: 50,
    contactNumber: '+919876503324',
    deliveryAvailable: true,
    hygieneRating: 4.9,
    isVerified: true,
    address: 'Dairy Circle Junction, Hosur Road',
    tags: ['15-Min Express Drop', 'Whey & Energy Bars', 'Doctor Teleconsult', 'Night Helpline'],
  },
  {
    id: 'srv_pharm_4',
    name: 'Sanjeevani Ayurvedic & Herbal Student Care',
    description: 'Herbal immunity boosters, digestion churna, cough syrups, and natural sleep/stress relief teas for scholars during exam periods.',
    category: ServiceCategory.PHARMACY,
    startingPrice: 60,
    contactNumber: '+919876503325',
    deliveryAvailable: true,
    hygieneRating: 4.7,
    isVerified: true,
    address: 'Tavarekere Main Road',
    tags: ['Ayurvedic Remedies', 'Immunity Boosters', 'Exam Stress Teas', 'Doctor Consultation'],
  },

  // 6. ACADEMIC PRINTS & BINDING (STATIONERY_PRINTING) - 4 OPTIONS
  {
    id: 'srv_print_1',
    name: 'PlotterCraft Academic Binding & Print Lab',
    description: 'High-speed project report printing, dissertation spiral & leather hard-cover binding, and architectural blueprint plotting. Send PDFs via WhatsApp for zero-queue collection.',
    category: ServiceCategory.STATIONERY_PRINTING,
    startingPrice: 2,
    contactNumber: '+919876507744',
    deliveryAvailable: false,
    hygieneRating: 4.8,
    isVerified: true,
    address: 'Bhavani Nagar, Behind Christ University',
    tags: ['Thesis Hard Binding', 'Plotter Printing', '₹2/page Print', 'WhatsApp Queue-Skip'],
  },
  {
    id: 'srv_print_2',
    name: 'XeroxPoint 24/7 Exam Night Photocopy & Notes Hub',
    description: 'Open until 3 AM during mid-semester and end-semester exams! Ready-printed question banks, course PPT notes, colored laser prints, and ID card laminations.',
    category: ServiceCategory.STATIONERY_PRINTING,
    startingPrice: 1.5,
    contactNumber: '+919876507745',
    deliveryAvailable: false,
    hygieneRating: 4.9,
    isVerified: true,
    address: 'Directly Opposite Christ Gate 2',
    tags: ['Open Till 3 AM Exam Nights', 'Syllabus Question Banks', 'Colour Laser ₹5', 'Lamination ₹20'],
  },
  {
    id: 'srv_print_3',
    name: 'PrintSprint Express Delivery to Hostel Gate',
    description: 'Upload assignments, lab records, and presentations through WhatsApp; get them printed, stapled or spiral bound, and delivered straight to Christ Gate 1/2.',
    category: ServiceCategory.STATIONERY_PRINTING,
    startingPrice: 2,
    contactNumber: '+919876507746',
    deliveryAvailable: true,
    hygieneRating: 4.7,
    isVerified: true,
    address: 'Tavarekere Student Alley',
    tags: ['Doorstep Gate Delivery', 'Spiral Binding ₹30', 'Glossy Photo Prints', 'Zero Queue'],
  },
  {
    id: 'srv_print_4',
    name: 'Scholars Stationery & Engineering Supplies',
    description: 'Drafting sheets, T-squares, drafting pens, graph journals, lab record books, bluebooks, and scientific calculators with student discounts.',
    category: ServiceCategory.STATIONERY_PRINTING,
    startingPrice: 15,
    contactNumber: '+919876507747',
    deliveryAvailable: false,
    hygieneRating: 4.8,
    isVerified: true,
    address: 'SG Palya Main Market',
    tags: ['Engineering Drafters', 'Lab Records & Bluebooks', 'Casio Calculators', 'Student Stationery'],
  },
];

export default function LocalServicesView({
  initialServices,
  savedIds,
  onToggleSave,
}: LocalServicesViewProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [isOptionsOpen, setIsOptionsOpen] = useState<boolean>(false);

  // Use full rich 24-service catalog if prop is missing or incomplete
  const servicesToDisplay = useMemo(() => {
    return initialServices && initialServices.length >= ALL_DAILY_FACILITY_SERVICES.length
      ? initialServices
      : (ALL_DAILY_FACILITY_SERVICES as any[]);
  }, [initialServices]);

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = {
      all: servicesToDisplay.length,
    };
    servicesToDisplay.forEach((s) => {
      counts[s.category] = (counts[s.category] || 0) + 1;
    });
    return counts;
  }, [servicesToDisplay]);

  const categories = [
    { id: 'all', label: 'All Provisions', count: categoryCounts['all'] || 24, icon: Zap },
    { id: ServiceCategory.TIFFIN_MEALS, label: 'Meal Passes & Mess', count: categoryCounts[ServiceCategory.TIFFIN_MEALS] || 4, icon: UtensilsCrossed },
    { id: ServiceCategory.LAUNDRY, label: 'Eco Laundry', count: categoryCounts[ServiceCategory.LAUNDRY] || 4, icon: Shirt },
    { id: ServiceCategory.WATER_CAN, label: 'Aqua Supply', count: categoryCounts[ServiceCategory.WATER_CAN] || 4, icon: Droplet },
    { id: ServiceCategory.ROOM_CLEANING, label: 'Room Cleaning', count: categoryCounts[ServiceCategory.ROOM_CLEANING] || 4, icon: Sparkles },
    { id: ServiceCategory.PHARMACY, label: 'Campus Apothecary', count: categoryCounts[ServiceCategory.PHARMACY] || 4, icon: Pill },
    { id: ServiceCategory.STATIONERY_PRINTING, label: 'Academic Prints', count: categoryCounts[ServiceCategory.STATIONERY_PRINTING] || 4, icon: Printer },
  ];

  const filteredServices = servicesToDisplay.filter((srv) => {
    if (selectedCategory !== 'all' && srv.category !== selectedCategory) {
      return false;
    }
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchName = srv.name?.toLowerCase().includes(q);
      const matchDesc = srv.description?.toLowerCase().includes(q);
      const matchAddress = srv.address?.toLowerCase().includes(q);
      const matchTags = (srv as any).tags?.some((t: string) => t.toLowerCase().includes(q));
      if (!matchName && !matchDesc && !matchAddress && !matchTags) return false;
    }
    return true;
  });

  return (
    <div className="space-y-6">
      {/* Daily Facility Header with Arrow Opener */}
      <div className="bg-white rounded-3xl border border-skyBrand-100 shadow-xs p-5 transition-all">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <h2 className="font-heading text-xl sm:text-2xl font-extrabold text-navyText">
              Daily Facility
            </h2>
            <button
              type="button"
              onClick={() => setIsOptionsOpen((prev) => !prev)}
              aria-label="Toggle search and options"
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-2xl bg-skyBrand-50 hover:bg-skyBrand-100 border border-skyBrand-200/80 text-skyBrand-700 font-bold text-xs transition-all shadow-2xs group cursor-pointer"
            >
              <span className="font-bold text-navyText-700">
                {selectedCategory === 'all'
                  ? 'All Options (24)'
                  : categories.find((c) => c.id === selectedCategory)?.label}
              </span>
              <ChevronDown
                className={`w-4 h-4 text-skyBrand-600 transition-transform duration-200 ${
                  isOptionsOpen ? 'rotate-180' : 'rotate-0'
                }`}
              />
            </button>
          </div>

          <p className="text-xs text-navyText-400 font-medium">
            Showing <strong className="text-skyBrand-600 font-extrabold">{filteredServices.length}</strong> verified options
          </p>
        </div>

        {/* Collapsible Search and Category Options */}
        {isOptionsOpen && (
          <div className="pt-4 mt-4 border-t border-skyBrand-100 space-y-4 animate-in fade-in slide-in-from-top-2 duration-200">
            {/* Search Input */}
            <div className="relative w-full max-w-md">
              <Search className="w-4 h-4 text-skyBrand-500 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by vendor, food, laundry, aqua..."
                className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-skyBrand-100 bg-skyBrand-50/40 text-xs text-navyText font-medium focus:border-skyBrand-500 focus:bg-white focus:outline-none transition-colors"
                autoFocus
              />
            </div>

            {/* Category Filter Options */}
            <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
              {categories.map((cat) => {
                const Icon = cat.icon;
                const isSelected = selectedCategory === cat.id;
                return (
                  <button
                    key={cat.id}
                    onClick={() => setSelectedCategory(cat.id)}
                    className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all border cursor-pointer ${
                      isSelected
                        ? 'bg-skyBrand-500 border-skyBrand-500 text-white shadow-xs'
                        : 'bg-skyBrand-50/70 border-skyBrand-100 text-navyText-600 hover:bg-skyBrand-100'
                    }`}
                  >
                    <Icon className={`w-3.5 h-3.5 ${isSelected ? 'text-white' : 'text-skyBrand-500'}`} />
                    <span>{cat.label}</span>
                    <span
                      className={`text-[10px] px-1.5 py-0.2 rounded-full font-extrabold ${
                        isSelected ? 'bg-white/25 text-white' : 'bg-skyBrand-100 text-skyBrand-700'
                      }`}
                    >
                      {cat.count}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Services Grid (3-4 options per category) */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filteredServices.map((service) => {
          const isSaved = savedIds.includes(service.id);
          const priceLabel = 
            service.category === ServiceCategory.TIFFIN_MEALS 
              ? `₹${service.startingPrice.toLocaleString('en-IN')}/mo`
              : service.category === ServiceCategory.LAUNDRY
              ? (service.startingPrice > 200 ? `₹${service.startingPrice.toLocaleString('en-IN')}/mo` : (service.startingPrice > 100 ? `₹${service.startingPrice}/piece` : `₹${service.startingPrice}/kg`))
              : service.category === ServiceCategory.WATER_CAN
              ? `₹${service.startingPrice}/can`
              : service.category === ServiceCategory.ROOM_CLEANING
              ? (service.startingPrice > 500 ? `₹${service.startingPrice}/mo` : `₹${service.startingPrice}/session`)
              : service.category === ServiceCategory.STATIONERY_PRINTING
              ? (service.startingPrice <= 5 ? `₹${service.startingPrice}/page` : `from ₹${service.startingPrice}`)
              : `from ₹${service.startingPrice}`;

          return (
            <div
              key={service.id}
              className="bg-white rounded-3xl border border-skyBrand-100 shadow-2xs hover:border-skyBrand-300 hover:shadow-sky-soft transition-all duration-200 p-5 flex flex-col justify-between space-y-4"
            >
              <div className="space-y-3">
                {/* Header Row */}
                <div className="flex items-start justify-between gap-2">
                  <span className="px-2.5 py-0.5 rounded-lg text-[10px] font-bold uppercase tracking-wider bg-skyBrand-50 text-skyBrand-700 border border-skyBrand-100">
                    {service.category?.replace(/_/g, ' ')}
                  </span>

                  <div className="flex items-center gap-1.5">
                    {service.hygieneRating && (
                      <span className="flex items-center gap-1 bg-amber-50 px-2 py-0.5 rounded-lg text-[10px] font-extrabold text-amber-700 border border-amber-200">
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
                  <h4 className="font-heading font-extrabold text-base text-navyText">
                    {service.name}
                  </h4>
                  <p className="text-xs text-navyText-500 font-medium line-clamp-3 mt-1 leading-relaxed">
                    {service.description}
                  </p>
                </div>

                {/* Location Line */}
                <div className="flex items-center gap-1 text-[11px] text-navyText-400 font-medium truncate">
                  <MapPin className="w-3 h-3 text-skyBrand-500 shrink-0" />
                  <span className="truncate">{service.address}</span>
                </div>

                {/* Service Tag Chips */}
                {(service as any).tags && (
                  <div className="flex flex-wrap gap-1 pt-1">
                    {(service as any).tags.map((tag: string, i: number) => (
                      <span
                        key={i}
                        className="text-[10px] font-semibold text-navyText-600 bg-skyBrand-50/70 px-2 py-0.5 rounded-lg border border-skyBrand-100/70"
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
                  <span className="block text-[10px] text-emerald-600 font-bold">
                    {service.deliveryAvailable ? '✓ Hostel Doorstep Delivery' : '• Counter Pickup / Self-Collect'}
                  </span>
                </div>

                <a
                  href={`https://wa.me/${service.contactNumber?.replace(/[^0-9]/g, '') || '919876501234'}?text=${encodeURIComponent(
                    `Hi, I found ${service.name} on UrbanMate Daily Facility. I would like to inquire/order.`
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-3.5 py-2 bg-emerald-500 hover:bg-emerald-600 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-xs transition-colors shrink-0"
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
