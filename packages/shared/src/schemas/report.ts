import { z } from 'zod';
import { mongoIdSchema, paginationQuerySchema } from './common.js';
import {
  ReportReason,
  ReportStatus,
  ReportTargetType,
} from '../types/report.js';

export const createReportSchema = z.object({
  targetType: z.nativeEnum(ReportTargetType),
  targetId: mongoIdSchema.optional(),
  reason: z.nativeEnum(ReportReason),
  description: z
    .string()
    .min(10, 'Please provide more context (minimum 10 characters)')
    .max(2000, 'Description is too long')
    .trim(),
});

export type CreateReportInput = z.infer<typeof createReportSchema>;

export const resolveReportSchema = z.object({
  status: z.enum([ReportStatus.RESOLVED, ReportStatus.DISMISSED]),
  moderatorNotes: z.string().max(1000).trim().optional(),
});

export type ResolveReportInput = z.infer<typeof resolveReportSchema>;

export const reportFilterQuerySchema = paginationQuerySchema.extend({
  status: z.nativeEnum(ReportStatus).optional(),
  targetType: z.nativeEnum(ReportTargetType).optional(),
});

export type ReportFilterQuery = z.infer<typeof reportFilterQuerySchema>;

