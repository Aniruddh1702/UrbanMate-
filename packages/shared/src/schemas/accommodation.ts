import { z } from 'zod';
import { mongoIdSchema, paginationQuerySchema } from './common.js';
import { geoPointSchema } from './location.js';
import {
  AccommodationType,
  Amenity,
  TargetGender,
} from '../types/accommodation.js';

export const accommodationPricingSchema = z.object({
  singleOccupancyPrice: z.number().int().positive().optional(),
  doubleOccupancyPrice: z.number().int().positive().optional(),
  tripleOccupancyPrice: z.number().int().positive().optional(),
  securityDeposit: z.number().int().nonnegative().default(0),
  noticePeriodDays: z.number().int().nonnegative().default(30),
  electricityChargesExtra: z.boolean().default(false),
});

export const accommodationImageSchema = z.object({
  url: z.string().url('Must be a valid URL'),
  isVerified: z.boolean().default(false),
  caption: z.string().max(100).optional(),
});

export const createAccommodationSchema = z.object({
  title: z.string().min(5).max(150).trim(),
  description: z.string().min(20).max(3000).trim(),
  type: z.nativeEnum(AccommodationType),
  targetGender: z.nativeEnum(TargetGender),
  cityId: mongoIdSchema,
  nearestCollegeId: mongoIdSchema.optional(),
  address: z.string().min(5).max(300).trim(),
  locality: z.string().min(2).max(100).trim(),
  location: geoPointSchema,
  pricing: accommodationPricingSchema,
  amenities: z.array(z.nativeEnum(Amenity)).default([]),
  images: z.array(accommodationImageSchema).default([]),
  availableFrom: z.string().datetime().optional(),
});

export type CreateAccommodationInput = z.infer<typeof createAccommodationSchema>;

export const updateAccommodationSchema = createAccommodationSchema.partial();

export type UpdateAccommodationInput = z.infer<typeof updateAccommodationSchema>;

export const accommodationFilterQuerySchema = paginationQuerySchema.extend({
  cityId: mongoIdSchema.optional(),
  collegeId: mongoIdSchema.optional(),
  type: z.nativeEnum(AccommodationType).optional(),
  targetGender: z.nativeEnum(TargetGender).optional(),
  minPrice: z.coerce.number().int().nonnegative().optional(),
  maxPrice: z.coerce.number().int().positive().optional(),
  amenities: z
    .string()
    .transform((val) => val.split(',').map((s) => s.trim()))
    .optional(),
  latitude: z.coerce.number().min(-90).max(90).optional(),
  longitude: z.coerce.number().min(-180).max(180).optional(),
  maxDistanceMeters: z.coerce.number().positive().max(50000).default(10000).optional(),
  sortBy: z.enum(['price_asc', 'price_desc', 'rating', 'distance', 'newest']).default('newest'),
});

export type AccommodationFilterQuery = z.infer<typeof accommodationFilterQuerySchema>;

export const compareAccommodationsSchema = z.object({
  listingIds: z
    .array(mongoIdSchema)
    .min(2, 'Must provide at least 2 accommodations to compare')
    .max(4, 'Can compare at most 4 accommodations simultaneously'),
});

export type CompareAccommodationsInput = z.infer<typeof compareAccommodationsSchema>;

