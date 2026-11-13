import { z } from 'zod';
import { mongoIdSchema } from './common.js';
import {
  CleanlinessStandard,
  DietaryPreference,
  SleepSchedule,
} from '../types/studentProfile.js';

export const lifestyleSchema = z.object({
  diet: z.nativeEnum(DietaryPreference).default(DietaryPreference.ANY),
  sleepSchedule: z.nativeEnum(SleepSchedule).default(SleepSchedule.FLEXIBLE),
  cleanliness: z.nativeEnum(CleanlinessStandard).default(CleanlinessStandard.MODERATE),
  smoking: z.boolean().default(false),
  drinking: z.boolean().default(false),
});

export const budgetSchema = z
  .object({
    minRent: z.number().int().nonnegative().default(0),
    maxRent: z.number().int().positive(),
  })
  .refine((data) => data.maxRent >= data.minRent, {
    message: 'maxRent must be greater than or equal to minRent',
    path: ['maxRent'],
  });

export const createStudentProfileSchema = z.object({
  collegeId: mongoIdSchema.optional(),
  course: z.string().max(100).optional(),
  graduationYear: z.number().int().min(2020).max(2035).optional(),
  budget: budgetSchema.optional(),
  lifestyle: lifestyleSchema.optional(),
});

export type CreateStudentProfileInput = z.infer<typeof createStudentProfileSchema>;

export const updateStudentProfileSchema = createStudentProfileSchema.partial();

export type UpdateStudentProfileInput = z.infer<typeof updateStudentProfileSchema>;

