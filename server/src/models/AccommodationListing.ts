import { Schema, model, Document, Types } from 'mongoose';
import {
  AccommodationImage,
  AccommodationPricing,
  AccommodationType,
  Amenity,
  GeoPoint,
  TargetGender,
} from '@urbanmate/shared';

export interface IAccommodationListing extends Document {
  ownerId: Types.ObjectId;
  title: string;
  description: string;
  type: AccommodationType;
  targetGender: TargetGender;
  cityId: Types.ObjectId;
  nearestCollegeId?: Types.ObjectId;
  address: string;
  locality: string;
  location: GeoPoint;
  pricing: AccommodationPricing;
  amenities: Amenity[];
  images: AccommodationImage[];
  isVerified: boolean;
  verifiedAt?: Date;
  averageRating: number;
  reviewCount: number;
  availableFrom?: Date;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const accommodationListingSchema = new Schema<IAccommodationListing>(
  {
    ownerId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      required: true,
      trim: true,
    },
    type: {
      type: String,
      enum: Object.values(AccommodationType),
      required: true,
      index: true,
    },
    targetGender: {
      type: String,
      enum: Object.values(TargetGender),
      required: true,
      index: true,
    },
    cityId: {
      type: Schema.Types.ObjectId,
      ref: 'City',
      required: true,
      index: true,
    },
    nearestCollegeId: {
      type: Schema.Types.ObjectId,
      ref: 'College',
      index: true,
    },
    address: {
      type: String,
      required: true,
      trim: true,
    },
    locality: {
      type: String,
      required: true,
      trim: true,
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
    pricing: {
      singleOccupancyPrice: { type: Number },
      doubleOccupancyPrice: { type: Number },
      tripleOccupancyPrice: { type: Number },
      securityDeposit: { type: Number, default: 0 },
      noticePeriodDays: { type: Number, default: 30 },
      electricityChargesExtra: { type: Boolean, default: false },
    },
    amenities: {
      type: [String],
      enum: Object.values(Amenity),
      default: [],
    },
    images: [
      {
        url: { type: String, required: true },
        isVerified: { type: Boolean, default: false },
        caption: { type: String },
      },
    ],
    isVerified: {
      type: Boolean,
      default: false,
      index: true,
    },
    verifiedAt: {
      type: Date,
    },
    averageRating: {
      type: Number,
      default: 0,
      min: 0,
      max: 5,
    },
    reviewCount: {
      type: Number,
      default: 0,
    },
    availableFrom: {
      type: Date,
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

// Indexes
accommodationListingSchema.index({ location: '2dsphere' });
accommodationListingSchema.index({ cityId: 1, type: 1, isActive: 1 });
accommodationListingSchema.index({
  nearestCollegeId: 1,
  'pricing.doubleOccupancyPrice': 1,
});
accommodationListingSchema.index({ averageRating: -1 });

export const AccommodationListing = model<IAccommodationListing>(
  'AccommodationListing',
  accommodationListingSchema
);

