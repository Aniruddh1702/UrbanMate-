import { z } from 'zod';
import { mongoIdSchema } from './common.js';

export const aiChatRequestSchema = z.object({
  conversationId: z.string().uuid().optional(),
  message: z.string().min(1, 'Message cannot be empty').max(2000, 'Message is too long').trim(),
  language: z.enum(['en', 'hi', 'hinglish']).default('en'),
  clientContext: z
    .object({
      collegeId: mongoIdSchema.optional(),
      cityId: mongoIdSchema.optional(),
      latitude: z.number().min(-90).max(90).optional(),
      longitude: z.number().min(-180).max(180).optional(),
    })
    .optional(),
});

export type AIChatRequestInput = z.infer<typeof aiChatRequestSchema>;

