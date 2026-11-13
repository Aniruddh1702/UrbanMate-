import { Schema, model, Document, Types } from 'mongoose';
import { SavedItemType } from '@urbanmate/shared';

export interface ISavedItem extends Document {
  userId: Types.ObjectId;
  itemType: SavedItemType;
  itemId: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const savedItemSchema = new Schema<ISavedItem>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    itemType: {
      type: String,
      enum: Object.values(SavedItemType),
      required: true,
    },
    itemId: {
      type: Schema.Types.ObjectId,
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

savedItemSchema.index(
  { userId: 1, itemType: 1, itemId: 1 },
  { unique: true }
);

export const SavedItem = model<ISavedItem>('SavedItem', savedItemSchema);

