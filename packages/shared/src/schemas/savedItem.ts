import { z } from 'zod';
import { mongoIdSchema } from './common.js';
import { SavedItemType } from '../types/savedItem.js';

export const saveItemSchema = z.object({
  itemType: z.nativeEnum(SavedItemType),
  itemId: mongoIdSchema,
});

export type SaveItemInput = z.infer<typeof saveItemSchema>;

