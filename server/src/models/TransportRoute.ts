import { Schema, model, Document, Types } from 'mongoose';
import { TransitMode, TransportRouteDetails } from '@urbanmate/shared';

export interface ITransportRoute extends Document {
  cityId: Types.ObjectId;
  collegeId: Types.ObjectId;
  originLocality: string;
  destinationCampus: string;
  transitModes: TransitMode[];
  routeDetails: TransportRouteDetails;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const transportRouteSchema = new Schema<ITransportRoute>(
  {
    cityId: {
      type: Schema.Types.ObjectId,
      ref: 'City',
      required: true,
      index: true,
    },
    collegeId: {
      type: Schema.Types.ObjectId,
      ref: 'College',
      required: true,
      index: true,
    },
    originLocality: {
      type: String,
      required: true,
      trim: true,
      index: true,
    },
    destinationCampus: {
      type: String,
      required: true,
      trim: true,
    },
    transitModes: {
      type: [String],
      enum: Object.values(TransitMode),
      required: true,
    },
    routeDetails: {
      metroLine: { type: String },
      nearestStation: { type: String },
      busRouteNumbers: { type: [String], default: [] },
      estimatedMinutes: { type: Number, required: true },
      approximateFareInr: { type: Number, required: true },
      lastMileGuidance: { type: String, required: true },
      nightTravelSafetyRating: { type: Number, default: 4, min: 1, max: 5 },
      safetyTips: { type: [String], default: [] },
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

transportRouteSchema.index({ collegeId: 1, originLocality: 1 });

export const TransportRoute = model<ITransportRoute>(
  'TransportRoute',
  transportRouteSchema
);

