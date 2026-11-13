import { z } from 'zod';
import { mongoIdSchema } from './common.js';

export const geoPointSchema = z.object({
  type: z.literal('Point'),
  coordinates: z.tuple([
    z.number().min(-180).max(180), // longitude
    z.number().min(-90).max(90),   // latitude
  ]),
});

export const createCitySchema = z.object({
  name: z.string().min(2).max(100).trim(),
  state: z.string().min(2).max(100).trim(),
  location: geoPointSchema,
  popularLocalities: z.array(z.string().min(2)).default([]),
  isActive: z.boolean().default(true),
});

export type CreateCityInput = z.infer<typeof createCitySchema>;

export const createCollegeSchema = z.object({
  name: z.string().min(3).max(200).trim(),
  cityId: mongoIdSchema,
  campus: z.string().max(100).optional(),
  location: geoPointSchema,
  address: z.string().min(5).max(300).trim(),
  isActive: z.boolean().default(true),
});

export type CreateCollegeInput = z.infer<typeof createCollegeSchema>;

