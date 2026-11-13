import { Schema, model, Document } from 'mongoose';
import { GeoPoint } from '@urbanmate/shared';

export interface ICity extends Document {
  name: string;
  state: string;
  location: GeoPoint;
  popularLocalities: string[];
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const citySchema = new Schema<ICity>(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    state: {
      type: String,
      required: true,
      trim: true,
    },
    location: {
      type: {
        type: String,
        enum: ['Point'],
        required: true,
        default: 'Point',
      },
      coordinates: {
        type: [Number], // [longitude, latitude]
        required: true,
      },
    },
    popularLocalities: {
      type: [String],
      default: [],
    },
    isActive: {
      type: Boolean,
      default: true,
      index: true,
    },
  },
  {
    timestamps: true,
  }
);

citySchema.index({ name: 1, state: 1 }, { unique: true });
citySchema.index({ location: '2dsphere' });

export const City = model<ICity>('City', citySchema);

