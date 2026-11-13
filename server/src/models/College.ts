import { Schema, model, Document, Types } from 'mongoose';
import { GeoPoint } from '@urbanmate/shared';

export interface ICollege extends Document {
  name: string;
  cityId: Types.ObjectId;
  campus?: string;
  location: GeoPoint;
  address: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const collegeSchema = new Schema<ICollege>(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    cityId: {
      type: Schema.Types.ObjectId,
      ref: 'City',
      required: true,
      index: true,
    },
    campus: {
      type: String,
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
    address: {
      type: String,
      required: true,
      trim: true,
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

collegeSchema.index({ location: '2dsphere' });
collegeSchema.index({ cityId: 1, name: 1 });

export const College = model<ICollege>('College', collegeSchema);

