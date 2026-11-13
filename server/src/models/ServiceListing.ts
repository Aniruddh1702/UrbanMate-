import { Schema, model, Document, Types } from 'mongoose';
import { GeoPoint, ServiceCategory } from '@urbanmate/shared';

export interface IServiceListing extends Document {
  providerId: Types.ObjectId;
  name: string;
  description: string;
  category: ServiceCategory;
  cityId: Types.ObjectId;
  location: GeoPoint;
  address: string;
  contactNumber: string;
  startingPrice: number;
  deliveryAvailable: boolean;
  hygieneRating?: number;
  isVerified: boolean;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const serviceListingSchema = new Schema<IServiceListing>(
  {
    providerId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      required: true,
      trim: true,
    },
    category: {
      type: String,
      enum: Object.values(ServiceCategory),
      required: true,
      index: true,
    },
    cityId: {
      type: Schema.Types.ObjectId,
      ref: 'City',
      required: true,
      index: true,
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
    contactNumber: {
      type: String,
      required: true,
      trim: true,
    },
    startingPrice: {
      type: Number,
      required: true,
      min: 0,
    },
    deliveryAvailable: {
      type: Boolean,
      default: false,
    },
    hygieneRating: {
      type: Number,
      min: 0,
      max: 5,
    },
    isVerified: {
      type: Boolean,
      default: false,
      index: true,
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

serviceListingSchema.index({ location: '2dsphere' });
serviceListingSchema.index({ cityId: 1, category: 1, isActive: 1 });

export const ServiceListing = model<IServiceListing>(
  'ServiceListing',
  serviceListingSchema
);

