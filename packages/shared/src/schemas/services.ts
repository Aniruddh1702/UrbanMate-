import { z } from 'zod';
import { mongoIdSchema, paginationQuerySchema } from './common.js';
import { geoPointSchema } from './location.js';
import { ServiceCategory } from '../types/services.js';

export const createServiceListingSchema = z.object({
  name: z.string().min(3).max(100).trim(),
  description: z.string().min(10).max(1000).trim(),
  category: z.nativeEnum(ServiceCategory),
  cityId: mongoIdSchema,
  location: geoPointSchema,
  address: z.string().min(5).max(300).trim(),
  contactNumber: z.string().regex(/^\+?[1-9]\d{7,14}$/, 'Invalid phone number format'),
  startingPrice: z.number().int().nonnegative(),
  deliveryAvailable: z.boolean().default(false),
});

export type CreateServiceListingInput = z.infer<typeof createServiceListingSchema>;

export const serviceFilterQuerySchema = paginationQuerySchema.extend({
  cityId: mongoIdSchema.optional(),
  category: z.nativeEnum(ServiceCategory).optional(),
  deliveryOnly: z.coerce.boolean().optional(),
  latitude: z.coerce.number().min(-90).max(90).optional(),
  longitude: z.coerce.number().min(-180).max(180).optional(),
  maxDistanceMeters: z.coerce.number().positive().max(30000).default(5000).optional(),
});

export type ServiceFilterQuery = z.infer<typeof serviceFilterQuerySchema>;

