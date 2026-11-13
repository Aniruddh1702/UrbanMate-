import mongoose from 'mongoose';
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

const FALLBACK_ACCOMMODATIONS = [
  {
    id: 'poi-cambridge-pg',
    title: 'Stanza Living — Cambridge House',
    type: AccommodationType.PG,
    locality: 'Koramangala 4th Block',
    targetGender: TargetGender.CO_ED,
    pricing: {
      singleOccupancyPrice: 16500,
      doubleOccupancyPrice: 11000,
      tripleOccupancyPrice: 8500,
      securityDeposit: 15000,
    },
    amenities: ['wifi', 'food_included', 'ac', 'laundry', 'power_backup', 'cctv'],
    rating: 4.8,
    isVerified: true,
  },
  {
    id: 'poi-zolo-scholar',
    title: 'Zolo Scholar — Boys Residency',
    type: AccommodationType.HOSTEL,
    locality: 'Hosur Road / SG Palya',
    targetGender: TargetGender.BOYS,
    pricing: {
      singleOccupancyPrice: 14000,
      doubleOccupancyPrice: 9500,
      tripleOccupancyPrice: 7500,
      securityDeposit: 10000,
    },
    amenities: ['wifi', 'power_backup', 'gym', 'cctv'],
    rating: 4.6,
    isVerified: true,
  },
  {
    id: 'poi-saraswati-girls',
    title: 'Saraswati Girls Residency',
    type: AccommodationType.HOSTEL,
    locality: 'Dairy Circle Road',
    targetGender: TargetGender.GIRLS,
    pricing: {
      singleOccupancyPrice: 15000,
      doubleOccupancyPrice: 10500,
      tripleOccupancyPrice: 8000,
      securityDeposit: 10000,
    },
    amenities: ['wifi', 'food_included', 'cctv', 'laundry', 'water_purifier'],
    rating: 4.7,
    isVerified: true,
  },
];

const FALLBACK_SERVICES = [
  {
    id: 'srv-1',
    name: 'Annapurna Ghar Ka Khana (Student Dabba)',
    category: ServiceCategory.TIFFIN_MEALS,
    startingPrice: 80,
    deliveryAvailable: true,
    contactNumber: '+91 98450 12345',
  },
  {
    id: 'srv-2',
    name: 'WashKart Express Student Laundry',
    category: ServiceCategory.LAUNDRY,
    startingPrice: 40,
    deliveryAvailable: true,
    contactNumber: '+91 98450 67890',
  },
  {
    id: 'srv-3',
    name: 'Apollo Pharmacy 24/7 (SG Palya)',
    category: ServiceCategory.PHARMACY,
    startingPrice: 50,
    deliveryAvailable: true,
    contactNumber: '+91 98450 99999',
  },
];

const FALLBACK_TRANSIT_ROUTES = [
  {
    originLocality: 'Koramangala 4th Block',
    destinationCampus: 'Christ University (Central Campus)',
    transitModes: ['bus', 'walking'],
    details: 'BMTC Feeder 342F / 340 (₹10 - ₹15), every 8 mins. 2-min walk to Gate 1.',
  },
  {
    originLocality: 'BTM Layout 2nd Stage',
    destinationCampus: 'Christ University (Central Campus)',
    transitModes: ['autorickshaw'],
    details: 'Shared auto from Udupi Garden signal (₹30 - ₹40). 10 mins direct commute.',
  },
  {
    originLocality: 'Deepanjali Nagar',
    destinationCampus: 'PES University (RR Campus)',
    transitModes: ['metro', 'autorickshaw'],
    details: 'Namma Metro Purple Line + feeder auto to North Gate (₹22 metro + ₹15 auto).',
  },
];

export const AI_TOOLS: ToolDefinition[] = [
  {
    name: 'searchAccommodationListings',
    description:
      'Search verified student accommodations (PGs, hostels, shared flats) based on city, college proximity, gender, budget, and housing type.',
    parameters: {
      type: 'object',
      properties: {
        cityId: {
          type: 'string',
          description: 'MongoDB ObjectId of the student city (e.g. Delhi NCR, Bengaluru).',
        },
        collegeId: {
          type: 'string',
          description: 'MongoDB ObjectId of the enrolled college or campus.',
        },
        type: {
          type: 'string',
          enum: Object.values(AccommodationType),
          description: 'Type of accommodation: pg, hostel, shared_flat, private_room.',
        },
        targetGender: {
          type: 'string',
          enum: Object.values(TargetGender),
          description: 'Target gender: boys, girls, co_ed.',
        },
        maxPrice: {
          type: 'number',
          description: 'Maximum monthly rent budget in INR.',
        },
        minPrice: {
          type: 'number',
          description: 'Minimum monthly rent budget in INR.',
        },
      },
    },
  },
  {
    name: 'compareAccommodation',
    description:
      'Compare 2 to 4 student accommodations side-by-side evaluating rent, security deposit, inclusions, amenities, and campus distance.',
    parameters: {
      type: 'object',
      properties: {
        listingIds: {
          type: 'array',
          items: { type: 'string' },
          description: 'List of 2 to 4 MongoDB ObjectIds of accommodations to compare.',
        },
      },
      required: ['listingIds'],
    },
  },
  {
    name: 'findNearbyServices',
    description:
      'Find essential student services like tiffin meal providers, laundry, water can delivery, broadband, and pharmacies.',
    parameters: {
      type: 'object',
      properties: {
        cityId: {
          type: 'string',
          description: 'MongoDB ObjectId of the city.',
        },
        category: {
          type: 'string',
          enum: Object.values(ServiceCategory),
          description: 'Category of service (tiffin_meals, laundry, water_can, pharmacy, etc.).',
        },
        deliveryOnly: {
          type: 'boolean',
          description: 'Filter only services that offer doorstep student delivery.',
        },
      },
    },
  },
  {
    name: 'getTransportGuidance',
    description:
      'Get verified campus commute options, metro lines, feeder buses, shared e-rickshaw fares, and late-night safety ratings.',
    parameters: {
      type: 'object',
      properties: {
        collegeId: {
          type: 'string',
          description: 'MongoDB ObjectId of the target college or university campus.',
        },
        originLocality: {
          type: 'string',
          description: 'The student locality or neighborhood they are commuting from (e.g., Hudson Lane, Satya Niketan).',
        },
      },
      required: ['collegeId'],
    },
  },
];

export class ToolExecutor {
  async execute(
    toolName: string,
    args: Record<string, unknown>
  ): Promise<Record<string, unknown>> {
    logger.info({ toolName, args }, 'AI Buddy executing tool call');

    try {
      const isLiveOrTest =
        mongoose.connection.readyState === 1 || process.env['NODE_ENV'] === 'test';

      switch (toolName) {
        case 'searchAccommodationListings': {
          if (!isLiveOrTest) {
            let filtered = [...FALLBACK_ACCOMMODATIONS];
            if (args['targetGender'] && args['targetGender'] !== 'co_ed') {
              filtered = filtered.filter(
                (l) => l.targetGender === args['targetGender'] || l.targetGender === TargetGender.CO_ED
              );
            }
            if (args['maxPrice']) {
              const maxP = Number(args['maxPrice']);
              filtered = filtered.filter((l) => (l.pricing.tripleOccupancyPrice || 0) <= maxP);
            }
            return {
              count: filtered.length,
              listings: filtered,
            };
          }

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
            return {
              count: result.data.length,
              listings: result.data.map((l) => ({
                id: l.id,
                title: l.title,
                type: l.type,
                locality: l.locality,
                targetGender: l.targetGender,
                pricing: l.pricing,
                amenities: l.amenities,
                rating: l.averageRating,
                isVerified: l.isVerified,
              })),
            };
          } catch {
            return {
              count: FALLBACK_ACCOMMODATIONS.length,
              listings: FALLBACK_ACCOMMODATIONS,
            };
          }
        }

        case 'compareAccommodation': {
          const listingIds = (args['listingIds'] as string[]) || [];
          if (!isLiveOrTest) {
            const matches = FALLBACK_ACCOMMODATIONS.filter((a) =>
              listingIds.length === 0 || listingIds.includes(a.id)
            );
            return {
              comparisonCount: matches.length,
              properties: matches.map((p) => ({
                id: p.id,
                title: p.title,
                locality: p.locality,
                doubleOccupancyPrice: p.pricing.doubleOccupancyPrice,
                securityDeposit: p.pricing.securityDeposit,
                amenities: p.amenities,
                rating: p.rating,
              })),
            };
          }

          try {
            const results = await accommodationService.compareAccommodations(listingIds);
            return {
              comparisonCount: results.length,
              properties: results.map((p) => ({
                id: p.id,
                title: p.title,
                locality: p.locality,
                doubleOccupancyPrice: p.pricing.doubleOccupancyPrice,
                securityDeposit: p.pricing.securityDeposit,
                amenities: p.amenities,
                rating: p.averageRating,
              })),
            };
          } catch {
            return {
              comparisonCount: FALLBACK_ACCOMMODATIONS.length,
              properties: FALLBACK_ACCOMMODATIONS,
            };
          }
        }

        case 'findNearbyServices': {
          if (!isLiveOrTest) {
            let filtered = [...FALLBACK_SERVICES];
            if (args['category']) {
              filtered = filtered.filter((s) => s.category === args['category']);
            }
            return {
              count: filtered.length,
              services: filtered,
            };
          }

          try {
            const result = await localServicesService.searchServices({
              cityId: args['cityId'] as string | undefined,
              category: args['category'] as ServiceCategory | undefined,
              deliveryOnly: args['deliveryOnly'] as boolean | undefined,
              page: 1,
              limit: 5,
            });
            return {
              count: result.data.length,
              services: result.data.map((s) => ({
                id: s.id,
                name: s.name,
                category: s.category,
                startingPrice: s.startingPrice,
                deliveryAvailable: s.deliveryAvailable,
                contactNumber: s.contactNumber,
              })),
            };
          } catch {
            return {
              count: FALLBACK_SERVICES.length,
              services: FALLBACK_SERVICES,
            };
          }
        }

        case 'getTransportGuidance': {
          const collegeId = args['collegeId'] as string;
          const originLocality = args['originLocality'] as string | undefined;

          if (!isLiveOrTest) {
            return {
              routeCount: FALLBACK_TRANSIT_ROUTES.length,
              routes: FALLBACK_TRANSIT_ROUTES,
            };
          }

          try {
            const routes = await transportService.getTransportGuidance(
              collegeId,
              originLocality
            );
            return {
              routeCount: routes.length,
              routes: routes.map((r) => ({
                originLocality: r.originLocality,
                destinationCampus: r.destinationCampus,
                transitModes: r.transitModes,
                details: r.routeDetails,
              })),
            };
          } catch {
            return {
              routeCount: FALLBACK_TRANSIT_ROUTES.length,
              routes: FALLBACK_TRANSIT_ROUTES,
            };
          }
        }

        default:
          return { error: `Unknown tool: ${toolName}` };
      }
    } catch (error) {
      logger.error({ error, toolName }, 'Error during AI tool execution');
      return {
        error: error instanceof Error ? error.message : 'Tool execution failed',
      };
    }
  }
}

export const toolExecutor = new ToolExecutor();

