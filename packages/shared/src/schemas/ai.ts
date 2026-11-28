import { z } from 'zod';

export const aiChatRequestSchema = z.object({
  conversationId: z.string().optional(),
  message: z.string().min(1, 'Message cannot be empty').max(3000, 'Message is too long').trim(),
  language: z.enum(['en', 'hi', 'hinglish']).default('en'),
  clientContext: z
    .object({
      collegeId: z.string().optional(),
      cityId: z.string().optional(),
      latitude: z.number().min(-90).max(90).optional(),
      longitude: z.number().min(-180).max(180).optional(),
      activeTab: z.string().optional(),
    })
    .optional(),
  confirmedAction: z
    .object({
      action: z.string(),
      payload: z.record(z.unknown()),
    })
    .optional(),
});

export type AIChatRequestInput = z.infer<typeof aiChatRequestSchema>;
