import { z } from 'zod';
import { mongoIdSchema } from './common.js';
import { TransitMode } from '../types/transport.js';

export const transportRouteDetailsSchema = z.object({
  metroLine: z.string().max(100).optional(),
  nearestStation: z.string().max(100).optional(),
  busRouteNumbers: z.array(z.string()).default([]),
  estimatedMinutes: z.number().int().positive(),
  approximateFareInr: z.number().int().nonnegative(),
  lastMileGuidance: z.string().min(5).max(500).trim(),
  nightTravelSafetyRating: z.number().min(1).max(5).default(4),
  safetyTips: z.array(z.string()).default([]),
});

export const createTransportRouteSchema = z.object({
  cityId: mongoIdSchema,
  collegeId: mongoIdSchema,
  originLocality: z.string().min(2).max(100).trim(),
  destinationCampus: z.string().min(2).max(100).trim(),
  transitModes: z.array(z.nativeEnum(TransitMode)).min(1),
  routeDetails: transportRouteDetailsSchema,
  isActive: z.boolean().default(true),
});

export type CreateTransportRouteInput = z.infer<typeof createTransportRouteSchema>;

export const transportQuerySchema = z.object({
  collegeId: mongoIdSchema,
  originLocality: z.string().trim().optional(),
});

export type TransportQuery = z.infer<typeof transportQuerySchema>;

