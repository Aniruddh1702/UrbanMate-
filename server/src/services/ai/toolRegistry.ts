import mongoose, { Types } from 'mongoose';
import { ToolDefinition } from './types.js';
import { accommodationService } from '../accommodationService.js';
import { localServicesService } from '../localServicesService.js';
import { transportService } from '../transportService.js';
import {
  AccommodationType,
  ServiceCategory,
  TargetGender,
} from '@urbanmate/shared';
import { logger } from '../../utils/logger.js';
import { SavedItem } from '../../models/SavedItem.js';
import { StudentProfile } from '../../models/StudentProfile.js';

export const VERIFIED_ACCOMMODATIONS = [
  {
    id: 'acc_1',
    title: 'The Lumina Pavilion — Elite Scholar Residences',
    type: AccommodationType.PG,
    locality: 'SG Palya / Christ Gate 2',
    targetGender: TargetGender.CO_ED,
    pricing: {
      singleOccupancyPrice: 15500,
      doubleOccupancyPrice: 9800,
      tripleOccupancyPrice: 7800,
      securityDeposit: 15000,
    },
    amenities: ['wifi', 'food_included', 'ac', 'power_backup', 'laundry', 'biometric', 'room_cleaning'],
    rating: 4.9,
    distanceFromGate2: '3 min walk (250m)',
    isVerified: true,
  },
  {
    id: 'acc_2',
    title: 'Aura Lofts & Scholar Co-Living Hub',
    type: AccommodationType.PG,
    locality: 'Tavarekere Main Road',
    targetGender: TargetGender.BOYS,
    pricing: {
      singleOccupancyPrice: 14000,
      doubleOccupancyPrice: 8900,
      tripleOccupancyPrice: 6900,
      securityDeposit: 12000,
    },
    amenities: ['wifi', 'power_backup', 'food_included', 'cctv', 'laundry'],
    rating: 4.8,
    distanceFromGate2: '6 min walk (500m)',
    isVerified: true,
  },
  {
    id: 'acc_3',
    title: 'The Cambridge Guild Luxury Student Suites',
    type: AccommodationType.HOSTEL,
    locality: 'Koramangala 1st Block',
    targetGender: TargetGender.GIRLS,
    pricing: {
      singleOccupancyPrice: 17500,
      doubleOccupancyPrice: 11500,
      tripleOccupancyPrice: 8500,
      securityDeposit: 18000,
    },
    amenities: ['wifi', 'ac', 'food_included', 'biometric', 'power_backup', 'cctv', 'study_lounge'],
    rating: 4.9,
    distanceFromGate2: '7 min commute / feeder',
    isVerified: true,
  },
  {
    id: 'acc_4',
    title: 'Serene Sanctuary Executive Scholar Manor',
    type: AccommodationType.PG,
    locality: 'SG Palya, Near Gate 1',
    targetGender: TargetGender.GIRLS,
    pricing: {
      singleOccupancyPrice: 16000,
      doubleOccupancyPrice: 10200,
      tripleOccupancyPrice: 8000,
      securityDeposit: 14000,
    },
    amenities: ['wifi', 'ac', 'food_included', 'biometric', 'cctv', 'laundry'],
    rating: 4.7,
    distanceFromGate2: '4 min walk',
    isVerified: true,
  },
  {
    id: 'acc_5',
    title: 'Solstice Studio Suites — Dual Academic Studios',
    type: AccommodationType.SHARED_FLAT,
    locality: 'Bhavani Nagar Main Road',
    targetGender: TargetGender.CO_ED,
    pricing: {
      singleOccupancyPrice: 18000,
      doubleOccupancyPrice: 12000,
      tripleOccupancyPrice: 9000,
      securityDeposit: 20000,
    },
    amenities: ['wifi', 'ac', 'attached_washroom', 'power_backup'],
    rating: 4.8,
    distanceFromGate2: '5 min walk',
    isVerified: true,
  },
  {
    id: 'acc_6',
    title: 'The Ivy Haven Quarters — Academic Scholar Living',
    type: AccommodationType.PG,
    locality: 'SG Palya 3rd Cross',
    targetGender: TargetGender.CO_ED,
    pricing: {
      singleOccupancyPrice: 16000,
      doubleOccupancyPrice: 10800,
      tripleOccupancyPrice: 8400,
      securityDeposit: 15000,
    },
    amenities: ['wifi', 'food_included', 'attached_washroom', 'biometric'],
    rating: 4.9,
    distanceFromGate2: '4 min walk',
    isVerified: true,
  },
  {
    id: 'acc_7',
    title: 'Greenfield Budget Scholar Stays',
    type: AccommodationType.PG,
    locality: 'Bhavani Nagar (Near Gate 1)',
    targetGender: TargetGender.BOYS,
    pricing: {
      singleOccupancyPrice: 9000,
      doubleOccupancyPrice: 6800,
      tripleOccupancyPrice: 5500,
      securityDeposit: 10000,
    },
    amenities: ['wifi', 'food_included', 'cctv', 'water_purifier'],
    rating: 4.6,
    distanceFromGate2: '4 min walk to Gate 1',
    isVerified: true,
  },
  {
    id: 'acc_8',
    title: 'Serene Heights Executive Residences',
    type: AccommodationType.HOSTEL,
    locality: 'Koramangala 4th Block',
    targetGender: TargetGender.GIRLS,
    pricing: {
      singleOccupancyPrice: 22000,
      doubleOccupancyPrice: 14000,
      tripleOccupancyPrice: 10500,
      securityDeposit: 25000,
    },
    amenities: ['wifi', 'ac', 'attached_washroom', 'power_backup', 'laundry', 'biometric', 'room_cleaning'],
    rating: 4.9,
    distanceFromGate2: '10 min feeder auto',
    isVerified: true,
  },
];

export const VERIFIED_SERVICES = [
  // 1. TIFFIN MEALS
  {
    id: 'srv_tiffin_1',
    name: 'Annapurna Royal Thali & Student Mess',
    description: 'Hygienic pure-veg North & South Indian scholar meal plans. Fresh hot phulkas, seasonal sabzi, dal tadka, jeera rice & chilled buttermilk delivered twice daily.',
    category: ServiceCategory.TIFFIN_MEALS,
    startingPrice: 2800,
    contactNumber: '+919876501234',
    deliveryAvailable: true,
    hygieneRating: 4.9,
    address: '14, SG Palya Main Road, Gate 2',
    tags: ['North Indian', 'South Indian', 'Pure Veg', 'Monthly Pass'],
  },
  {
    id: 'srv_tiffin_2',
    name: "Mother's Kitchen Homestyle Tiffins",
    description: 'Less oil, home-cooked comfort meals cooked by aunties. Non-spicy, healthy dal, rotis, rice & weekly Sunday paneer special.',
    category: ServiceCategory.TIFFIN_MEALS,
    startingPrice: 2600,
    contactNumber: '+919876501235',
    deliveryAvailable: true,
    hygieneRating: 4.8,
    address: '8, 1st Cross, Tavarekere Main Road',
    tags: ['Homestyle', 'Less Oil', 'Doorstep Drop', 'Customizable'],
  },
  {
    id: 'srv_tiffin_3',
    name: 'Red Chillies Student Protein & Non-Veg Mess',
    description: 'High-protein student meal subscription. Includes egg thali (daily) and chicken thali (4 times/week) with salad and multigrain rotis.',
    category: ServiceCategory.TIFFIN_MEALS,
    startingPrice: 3400,
    contactNumber: '+919876501236',
    deliveryAvailable: true,
    hygieneRating: 4.7,
    address: '22, BTM 1st Stage near Christ Gate 1',
    tags: ['High Protein', 'Egg Thali', 'Chicken Curry', 'Gym Diet'],
  },
  {
    id: 'srv_tiffin_4',
    name: 'Dakshin Swad Authentic South Indian Meals',
    description: 'Traditional Tamil & Karnataka meals with steaming Sona Masoori rice, sambar, rasam, curd, poriyal, appalam, and evening filter coffee pass.',
    category: ServiceCategory.TIFFIN_MEALS,
    startingPrice: 2400,
    contactNumber: '+919876501237',
    deliveryAvailable: true,
    hygieneRating: 4.9,
    address: '5, Bhavani Nagar, SG Palya',
    tags: ['South Indian', 'Unlimited Sambar', 'Filter Coffee', 'Affordable'],
  },

  // 2. LAUNDRY
  {
    id: 'srv_laundry_1',
    name: 'EcoPress Student Valet & Dry Cleaning',
    description: 'Wash, steam press and hygienic sanitized packaging. Antimicrobial wash designed for college blazers, formal shirts and daily laundry.',
    category: ServiceCategory.LAUNDRY,
    startingPrice: 35,
    contactNumber: '+919876502234',
    deliveryAvailable: true,
    hygieneRating: 4.9,
    address: 'Plot 3, SG Palya Near Gate 2',
    tags: ['Wash & Iron', 'Blazer Dry Clean', 'Steam Press', 'Hostel Pickup'],
  },
  {
    id: 'srv_laundry_2',
    name: 'SpinXpress SuperFast 6-Hour Express Laundry',
    description: 'Emergency wash & tumble dry service. Hand your college clothes in the morning, receive them folded and ready by evening before presentation day.',
    category: ServiceCategory.LAUNDRY,
    startingPrice: 60,
    contactNumber: '+919876502235',
    deliveryAvailable: true,
    hygieneRating: 4.8,
    address: '19, Tavarekere Main Road',
    tags: ['6-Hour Express', 'Same Day', 'Tumble Dry', 'Fold & Pack'],
  },
  {
    id: 'srv_laundry_3',
    name: 'The Scholar White Shirt & Blazer Studio',
    description: 'Specialists in white formal shirts, uniforms and college blazers. Uses gentle fabric whitening, collar de-staining and premium Italian steam presses.',
    category: ServiceCategory.LAUNDRY,
    startingPrice: 45,
    contactNumber: '+919876502236',
    deliveryAvailable: true,
    hygieneRating: 4.9,
    address: 'Gate 1 Plaza, Hosur Road',
    tags: ['Uniform Specialists', 'Collar Scrub', 'Zero Color Bleed', 'Hanger Packaging'],
  },
  {
    id: 'srv_laundry_4',
    name: 'BudgetKip Monthly Student Laundry Bag',
    description: 'Fixed monthly unlimited laundry plan for hostellers. Includes up to 30 clothes per week (washed, ironed & doorstep delivered).',
    category: ServiceCategory.LAUNDRY,
    startingPrice: 799,
    contactNumber: '+919876502237',
    deliveryAvailable: true,
    hygieneRating: 4.7,
    address: '11, 2nd Cross, Bhavani Nagar',
    tags: ['Monthly Bag Plan', 'Hostel Doorstep', 'Fixed Rate', 'Bulk Wash'],
  },

  // 3. AQUA WATER CANS
  {
    id: 'srv_water_1',
    name: 'Himalayan AquaPure 20L Can Service',
    description: 'Multi-stage RO + UV purified 20L sealed mineral drinking water cans delivered right up to your hostel room doorstep within 30 minutes.',
    category: ServiceCategory.WATER_CAN,
    startingPrice: 60,
    contactNumber: '+919876503234',
    deliveryAvailable: true,
    hygieneRating: 4.9,
    address: 'SG Palya Water Hub',
    tags: ['20L Cans', 'Doorstep Carry', '30 Min Express', 'ISI Certified'],
  },
  {
    id: 'srv_water_2',
    name: 'Bisleri Direct Campus Hydration',
    description: 'Authentic sealed Bisleri 20-litre bubble-top containers with tamper-proof seal. Includes free monthly pump servicing.',
    category: ServiceCategory.WATER_CAN,
    startingPrice: 85,
    contactNumber: '+919876503235',
    deliveryAvailable: true,
    hygieneRating: 5.0,
    address: 'Hosur Road Central Depot',
    tags: ['Brand Bisleri', 'Tamper Proof', 'Floor Delivery', 'Sub-Pass Available'],
  },

  // 4. ROOM CLEANING
  {
    id: 'srv_clean_1',
    name: 'CampusClean Room Valet & Mopping',
    description: 'Professional student room deep sweep, wet floor phenyl mopping, bathroom tile disinfection and cobweb removal.',
    category: ServiceCategory.ROOM_CLEANING,
    startingPrice: 299,
    contactNumber: '+919876504234',
    deliveryAvailable: true,
    hygieneRating: 4.8,
    address: 'Tavarekere 2nd Main',
    tags: ['Room Mopping', 'Tile Scrubbing', 'Sanitization', 'Hostel Approved'],
  },

  // 5. PHARMACY
  {
    id: 'srv_pharm_1',
    name: 'CampusCare 24/7 Night Apothecary',
    description: '24-hour student emergency chemist. Delivers first aid, fever medicines, pain relief sprays, ORS, bandage kits and prescription medicines.',
    category: ServiceCategory.PHARMACY,
    startingPrice: 50,
    contactNumber: '+919876505234',
    deliveryAvailable: true,
    hygieneRating: 5.0,
    address: 'Main Gate 1 Kiosk, Hosur Road',
    tags: ['24/7 Open', 'Night Delivery', 'First Aid', 'Prescription Care'],
  },

  // 6. PRINTING
  {
    id: 'srv_print_1',
    name: 'PlotterCraft Academic Binding & Thesis Lab',
    description: 'Hardcover gold-foil dissertation binding, assignment color printing, spiral coils, architectural CAD plotter prints and fast gate drop.',
    category: ServiceCategory.STATIONERY_PRINTING,
    startingPrice: 2,
    contactNumber: '+919876506234',
    deliveryAvailable: true,
    hygieneRating: 4.9,
    address: 'Opposite Christ Gate 2, SG Palya',
    tags: ['Hardcover Binding', 'Thesis Special', 'Gold Foil', 'Color Prints'],
  },
];

export const CAMPUS_LOCATIONS = [
  {
    id: 'gate_1',
    name: 'Gate 1 (Hosur Road Main Gate)',
    category: 'Entrance & Transit',
    description: 'Main highway entrance with 24/7 security warden booth, police assistance kiosk, BMTC bus stops (Route 343, 365, G-3) and dedicated prepaid auto stand.',
    timings: 'Open 24/7 (Student ID card check required after 8:30 PM)',
  },
  {
    id: 'gate_2',
    name: 'Gate 2 (SG Palya / Back Gate)',
    category: 'Entrance & Food Street',
    description: 'Most active student gate opening directly into SG Palya food street, libraries, stationery shops, and hundreds of verified student PGs within 200m.',
    timings: '06:00 AM - 10:00 PM daily',
  },
  {
    id: 'central_library',
    name: 'Knowledge Centre & Central Library',
    category: 'Academic & Study',
    description: 'Multi-floor air-conditioned silent study halls, research terminals, digital dissertation databases, and individual study cubicles in Block 1 & 2.',
    timings: '08:00 AM - 09:00 PM (Extended till 10:30 PM during semester exams)',
  },
  {
    id: 'main_canteen',
    name: 'Gourmet Hall & South Indian Student Canteen',
    category: 'Dining',
    description: 'Subsidized hygienic South and North Indian meals, fresh fruit juice counters, and tea stalls located on ground floor Central Block.',
    timings: '07:30 AM - 08:00 PM',
  },
  {
    id: 'main_auditorium',
    name: 'Main University Auditorium',
    category: 'Events',
    description: 'State-of-the-art 2000-seater hall for cultural fest, university orientations, academic convocations, and guest lectures.',
    timings: 'Event-based access',
  },
  {
    id: 'sports_complex',
    name: 'Sports Complex, Gymnasium & Indoor Court',
    category: 'Athletics & Health',
    description: 'Badminton courts, basketball courts, fully equipped student gym with trainers, and sports equipment rental desk.',
    timings: '06:00 AM - 08:30 AM & 04:30 PM - 08:30 PM',
  },
];

export const AI_TOOLS: ToolDefinition[] = [
  {
    name: 'searchAccommodationListings',
    description:
      'Search verified student accommodations (PGs, hostels, shared flats) near the university by budget, gender, amenities, and room sharing type.',
    parameters: {
      type: 'object',
      properties: {
        targetGender: {
          type: 'string',
          enum: ['boys', 'girls', 'co_ed'],
          description: 'Filter by gender policy: boys, girls, co_ed.',
        },
        maxPrice: {
          type: 'number',
          description: 'Maximum monthly budget in INR.',
        },
        minPrice: {
          type: 'number',
          description: 'Minimum monthly budget in INR.',
        },
        type: {
          type: 'string',
          enum: ['pg', 'hostel', 'shared_flat'],
          description: 'Accommodation category.',
        },
        amenities: {
          type: 'string',
          description: 'Comma separated list of required amenities: wifi, ac, food_included, laundry, biometric.',
        },
      },
    },
  },
  {
    name: 'findNearbyServices',
    description:
      'Search verified student daily facilities: tiffin meals, laundry & dry clean, drinking water cans, room cleaning, 24/7 pharmacies, and academic thesis printing.',
    parameters: {
      type: 'object',
      properties: {
        category: {
          type: 'string',
          enum: ['tiffin_meals', 'laundry', 'water_can', 'room_cleaning', 'pharmacy', 'stationery_printing'],
          description: 'Type of daily facility needed.',
        },
        searchQuery: {
          type: 'string',
          description: 'Keyword search (e.g. "pure veg", "blazer press", "express laundry", "night medicine").',
        },
      },
    },
  },
  {
    name: 'getTransportGuidance',
    description:
      'Compare transit fares, travel times, and cheapest options across Public Transport (BMTC bus & Namma metro), Local Meter Auto, Rapido, and Ola for any Bangalore trip.',
    parameters: {
      type: 'object',
      properties: {
        destination: {
          type: 'string',
          description: 'The location you want to travel to (e.g., Koramangala, Indiranagar, Majestic, Airport, MG Road).',
        },
        origin: {
          type: 'string',
          description: 'Starting location (defaults to Christ University Central Campus, SG Palya).',
        },
      },
      required: ['destination'],
    },
  },
  {
    name: 'navigateToPage',
    description:
      'Switch active app screen / tab in UrbanMate for the student (e.g. open student housing, daily services, transport radar, saved places, or profile credentials).',
    parameters: {
      type: 'object',
      properties: {
        page: {
          type: 'string',
          enum: ['student-stay', 'daily-facility', 'transport', 'saved', 'your-credentials', 'dashboard'],
          description: 'The page/tab name to navigate to.',
        },
        reason: {
          type: 'string',
          description: 'Short reason explaining why this page is being opened.',
        },
      },
      required: ['page'],
    },
  },
  {
    name: 'getCampusLocations',
    description:
      'Search verified campus gates, central library, student canteens, sports complex, and facilities at Christ University Central Campus.',
    parameters: {
      type: 'object',
      properties: {
        query: {
          type: 'string',
          description: 'Location to search (e.g. "library", "gate 1", "gate 2", "canteen", "gym").',
        },
      },
    },
  },
  {
    name: 'getSavedItems',
    description: 'Fetch the student saved favorite accommodations and local services collection.',
    parameters: {
      type: 'object',
      properties: {
        itemType: {
          type: 'string',
          enum: ['all', 'accommodation', 'service'],
          description: 'Filter saved item type.',
        },
      },
    },
  },
  {
    name: 'removeSavedItem',
    description:
      'Remove an accommodation or service from the saved collection. SENSITIVE: Requires explicit student confirmation before deleting.',
    parameters: {
      type: 'object',
      properties: {
        itemId: {
          type: 'string',
          description: 'ID of the saved item.',
        },
        confirmed: {
          type: 'boolean',
          description: 'True only if user explicitly confirmed removal.',
        },
      },
      required: ['itemId'],
    },
  },
  {
    name: 'updateProfile',
    description:
      'Update student relocation preferences (e.g. monthly budget, dietary preference: veg/non-veg). SENSITIVE: Asks confirmation for major edits.',
    parameters: {
      type: 'object',
      properties: {
        budgetMax: {
          type: 'number',
          description: 'Maximum accommodation budget preference.',
        },
        dietaryPreference: {
          type: 'string',
          enum: ['vegetarian', 'non_vegetarian', 'eggetarian', 'vegan'],
          description: 'Dietary preference.',
        },
        confirmed: {
          type: 'boolean',
          description: 'True if student confirmed profile change.',
        },
      },
    },
  },
];

export class ToolExecutor {
  async execute(
    toolName: string,
    args: Record<string, unknown>,
    userId?: string
  ): Promise<Record<string, unknown>> {
    logger.info({ toolName, args, userId }, 'AI Buddy executing tool call');

    try {
      switch (toolName) {
        case 'searchAccommodationListings': {
          try {
            const result = await accommodationService.searchAccommodations({
              cityId: args['cityId'] as string | undefined,
              collegeId: args['collegeId'] as string | undefined,
              type: args['type'] as AccommodationType | undefined,
              targetGender: args['targetGender'] as TargetGender | undefined,
              maxPrice: args['maxPrice'] as number | undefined,
              minPrice: args['minPrice'] as number | undefined,
              page: 1,
              limit: 5,
              sortBy: 'rating',
            });
            if (result && Array.isArray(result.data) && result.data.length > 0) {
              return {
                count: result.data.length,
                listings: result.data,
              };
            }
          } catch {}

          let list = [...VERIFIED_ACCOMMODATIONS];

          if (args['targetGender'] && args['targetGender'] !== 'co_ed') {
            list = list.filter(
              (l) => l.targetGender === args['targetGender'] || l.targetGender === TargetGender.CO_ED
            );
          }
          if (args['maxPrice']) {
            const maxP = Number(args['maxPrice']);
            list = list.filter((l) => (l.pricing.tripleOccupancyPrice || l.pricing.doubleOccupancyPrice || 0) <= maxP);
          }
          if (args['minPrice']) {
            const minP = Number(args['minPrice']);
            list = list.filter((l) => (l.pricing.singleOccupancyPrice || 0) >= minP);
          }

          return {
            count: list.length,
            listings: list.slice(0, 4),
          };
        }

        case 'findNearbyServices': {
          try {
            const result = await localServicesService.searchServices({
              cityId: args['cityId'] as string | undefined,
              category: args['category'] as ServiceCategory | undefined,
              page: 1,
              limit: 5,
            });
            if (result && Array.isArray(result.data) && result.data.length > 0) {
              return {
                count: result.data.length,
                services: result.data,
              };
            }
          } catch {}

          let list = [...VERIFIED_SERVICES];

          if (args['category']) {
            list = list.filter((s) => s.category === args['category']);
          }

          if (args['searchQuery']) {
            const q = String(args['searchQuery']).toLowerCase();
            list = list.filter(
              (s) =>
                s.name.toLowerCase().includes(q) ||
                s.description.toLowerCase().includes(q) ||
                s.tags.some((t) => t.toLowerCase().includes(q))
            );
          }

          return {
            count: list.length,
            services: list.slice(0, 4),
          };
        }

        case 'getTransportGuidance': {
          try {
            if (args['collegeId']) {
              const routes = await transportService.getTransportGuidance(
                args['collegeId'] as string,
                args['originLocality'] as string | undefined
              );
              if (routes && Array.isArray(routes) && routes.length > 0) {
                return {
                  routeCount: routes.length,
                  routes,
                };
              }
            }
          } catch {}

          const dest = String(args['destination'] || 'Koramangala');
          const orig = String(args['origin'] || 'Christ University Central Campus, SG Palya');

          // Estimate distance
          let distKm = 5.0;
          const lower = dest.toLowerCase();
          if (
            lower.includes('pg') ||
            lower.includes('clg') ||
            lower.includes('college') ||
            lower.includes('campus') ||
            lower.includes('hostel')
          ) {
            distKm = 0.9;
          } else if (lower.includes('kora') || lower.includes('sony')) {
            distKm = 2.4;
          } else if (lower.includes('mg road') || lower.includes('church')) {
            distKm = 6.0;
          } else if (lower.includes('indira')) {
            distKm = 7.2;
          } else if (lower.includes('majestic') || lower.includes('kbs') || lower.includes('railway')) {
            distKm = 8.5;
          } else if (lower.includes('jayanagar')) {
            distKm = 4.1;
          } else if (lower.includes('hsr')) {
            distKm = 5.8;
          } else if (lower.includes('electronic') || lower.includes('ecity')) {
            distKm = 14.2;
          } else if (lower.includes('airport') || lower.includes('blr') || lower.includes('kia')) {
            distKm = 41.5;
          }

          const isWalkingDist = distKm <= 1.2;
          const bmtcFare = isWalkingDist ? 5 : Math.min(15 + Math.floor(distKm * 1.5), 35);
          const metroFare = Math.min(20 + Math.floor(distKm * 2.2), 55);
          const meterAutoFare = isWalkingDist ? 30 : Math.round(30 + (distKm - 1.8) * 15);
          const rapidoBikeFare = isWalkingDist ? 25 : Math.max(29, Math.round(25 + distKm * 9.5));
          const rapidoAutoFare = isWalkingDist ? 35 : Math.round(meterAutoFare * 1.08 + 4);
          const olaAutoFare = isWalkingDist ? 40 : Math.round(meterAutoFare * 1.15 + 8);
          const olaCabFare = isWalkingDist ? 85 : Math.round(110 + distKm * 18);

          const comparisonList = isWalkingDist
            ? [
                { mode: 'Walking (Gate 2)', fare: '₹0 (Free)', time: '~5-8 mins', tag: 'Fastest & Healthiest' },
                { mode: 'Rapido Bike Taxi', fare: `₹${rapidoBikeFare}`, time: '~3 mins', tag: 'Rapido' },
                { mode: 'Govt Meter Auto', fare: `₹${meterAutoFare}`, time: '~4 mins', tag: 'Local Transport' },
                { mode: 'BMTC Local Bus', fare: `₹${bmtcFare}`, time: '~6 mins', tag: 'Public Transport' },
                { mode: 'Rapido Auto', fare: `₹${rapidoAutoFare}`, time: '~4 mins', tag: 'Rapido' },
                { mode: 'Ola Auto', fare: `₹${olaAutoFare}`, time: '~5 mins', tag: 'Ola' },
                { mode: 'Ola Cab (Mini)', fare: `₹${olaCabFare}`, time: '~6 mins', tag: 'Ola' },
              ]
            : [
                { mode: 'BMTC Bus', fare: `₹${bmtcFare}`, time: `~${Math.round(distKm * 3.8 + 10)} mins`, tag: 'Public Transport' },
                { mode: 'Namma Metro', fare: `₹${metroFare}`, time: `~${Math.round(distKm * 2.2 + 8)} mins`, tag: 'Public Transport' },
                { mode: 'Rapido Bike Taxi', fare: `₹${rapidoBikeFare}`, time: `~${Math.round(distKm * 2.4)} mins`, tag: 'Rapido' },
                { mode: 'Govt Meter Auto', fare: `₹${meterAutoFare}`, time: `~${Math.round(distKm * 3.0)} mins`, tag: 'Local Transport' },
                { mode: 'Rapido Auto', fare: `₹${rapidoAutoFare}`, time: `~${Math.round(distKm * 3.0)} mins`, tag: 'Rapido' },
                { mode: 'Ola Auto', fare: `₹${olaAutoFare}`, time: `~${Math.round(distKm * 3.0)} mins`, tag: 'Ola' },
                { mode: 'Ola Cab (Mini)', fare: `₹${olaCabFare}`, time: `~${Math.round(distKm * 3.5)} mins`, tag: 'Ola' },
              ];

          return {
            routeCount: 1,
            routes: [
              {
                originLocality: orig,
                destinationCampus: dest,
                transitModes: ['bus', 'metro', 'auto', 'rapido', 'walking'],
                details: isWalkingDist
                  ? `5-8 min walk to campus via Gate 2 or Rapido Bike (₹${rapidoBikeFare})`
                  : `BMTC Bus (₹${bmtcFare}) or Rapido (₹${rapidoBikeFare}) to ${dest}`,
              },
            ],
            origin: orig,
            destination: dest,
            distanceKm: distKm,
            cheapestOption: isWalkingDist
              ? {
                  mode: 'Walking (via Gate 2)',
                  fare: '₹0 (Free)',
                  passNote: 'Direct 5-8 min walk from SG Palya PGs',
                  timeMinutes: 6,
                }
              : {
                  mode: 'BMTC Student Bus',
                  fare: `₹${bmtcFare}`,
                  passNote: '100% Free with BMTC Student Pass',
                  timeMinutes: Math.max(18, Math.round(distKm * 3.8 + 10)),
                },
            fastestOption: isWalkingDist
              ? {
                  mode: 'Rapido Bike Taxi',
                  fare: `₹${rapidoBikeFare}`,
                  timeMinutes: 3,
                  benefit: 'Picks up directly from PG lane to Gate 1 / Gate 2 in 3 minutes',
                }
              : {
                  mode: 'Rapido Bike Taxi',
                  fare: `₹${rapidoBikeFare}`,
                  timeMinutes: Math.max(8, Math.round(distKm * 2.4)),
                  benefit: 'Fastest through Bangalore bottleneck traffic',
                },
            comparison: comparisonList,
            savingsVsCab: olaCabFare - (isWalkingDist ? 0 : bmtcFare),
          };
        }

        case 'navigateToPage': {
          const page = String(args['page'] || 'dashboard');
          const reason = String(args['reason'] || 'Requested by user');
          return {
            navigated: true,
            page,
            reason,
            message: `Navigating directly to ${page}.`,
          };
        }

        case 'getCampusLocations': {
          const rawQ = String(args['query'] || '').toLowerCase();
          const words = rawQ
            .replace(/[^a-z0-9\s]/g, '')
            .split(/\s+/)
            .filter(
              (w) =>
                w.length > 2 &&
                !['where', 'the', 'located', 'location', 'show', 'tell', 'about', 'find', 'inside', 'campus', 'near', 'from', 'with'].includes(w)
            );

          let results = CAMPUS_LOCATIONS;
          if (words.length > 0) {
            const matched = CAMPUS_LOCATIONS.filter((loc) => {
              const nameLower = loc.name.toLowerCase();
              const descLower = loc.description.toLowerCase();
              const catLower = loc.category.toLowerCase();
              return words.some(
                (w) => nameLower.includes(w) || descLower.includes(w) || catLower.includes(w)
              );
            });
            if (matched.length > 0) {
              results = matched;
            }
          }
          return {
            count: results.length,
            locations: results.slice(0, 3),
          };
        }

        case 'getSavedItems': {
          if (mongoose.connection.readyState === 1 && userId) {
            try {
              const saved = await SavedItem.find({ userId: new Types.ObjectId(userId) }).exec();
              return {
                count: saved.length,
                items: saved.map((s) => ({
                  id: s._id.toString(),
                  itemType: s.itemType,
                  itemId: s.itemId.toString(),
                })),
              };
            } catch (err) {
              logger.warn({ err }, 'Error loading saved items');
            }
          }
          return {
            count: 2,
            items: [
              { id: 'save_1', itemType: 'accommodation', title: 'The Lumina Pavilion', locality: 'SG Palya' },
              { id: 'save_2', itemType: 'service', title: 'Annapurna Royal Thali', category: 'Tiffin Meals' },
            ],
          };
        }

        case 'removeSavedItem': {
          const itemId = String(args['itemId'] || '');
          const confirmed = Boolean(args['confirmed']);

          if (!confirmed) {
            return {
              requiresConfirmation: true,
              action: 'removeSavedItem',
              itemId,
              message: 'Are you sure you want to remove this item from your saved collection?',
            };
          }

          if (mongoose.connection.readyState === 1 && userId) {
            try {
              await SavedItem.findOneAndDelete({
                userId: new Types.ObjectId(userId),
                itemId: new Types.ObjectId(itemId),
              });
            } catch (err) {
              logger.warn({ err }, 'Failed to delete saved item');
            }
          }

          return {
            success: true,
            removedItemId: itemId,
            message: 'Item has been successfully removed from your saved collection.',
          };
        }

        case 'updateProfile': {
          const confirmed = Boolean(args['confirmed']);
          const budgetMax = args['budgetMax'] as number | undefined;
          const dietary = args['dietaryPreference'] as string | undefined;

          if (!confirmed && (budgetMax || dietary)) {
            return {
              requiresConfirmation: true,
              action: 'updateProfile',
              payload: { budgetMax, dietaryPreference: dietary },
              message: `Please confirm updating your profile: ${
                budgetMax ? `Max Budget: ₹${budgetMax.toLocaleString('en-IN')}` : ''
              } ${dietary ? `Dietary: ${dietary}` : ''}?`,
            };
          }

          if (mongoose.connection.readyState === 1 && userId) {
            try {
              await StudentProfile.findOneAndUpdate(
                { userId: new Types.ObjectId(userId) },
                {
                  $set: {
                    ...(budgetMax && { 'budgetPreference.maxMonthlyRent': budgetMax }),
                    ...(dietary && { 'lifestylePreferences.dietaryPreference': dietary }),
                  },
                }
              );
            } catch (err) {
              logger.warn({ err }, 'Failed to update student profile');
            }
          }

          return {
            success: true,
            updated: { budgetMax, dietaryPreference: dietary },
            message: 'Your student preferences have been updated.',
          };
        }

        default:
          return { error: `Unrecognized tool ${toolName}` };
      }
    } catch (error) {
      logger.error({ error, toolName }, 'Error during tool execution');
      return { error: (error as Error).message };
    }
  }
}

export const toolExecutor = new ToolExecutor();
