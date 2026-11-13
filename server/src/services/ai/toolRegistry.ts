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
      switch (toolName) {
        case 'searchAccommodationListings': {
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
        }

        case 'compareAccommodation': {
          const listingIds = args['listingIds'] as string[];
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
        }

        case 'findNearbyServices': {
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
        }

        case 'getTransportGuidance': {
          const collegeId = args['collegeId'] as string;
          const originLocality = args['originLocality'] as string | undefined;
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

