import { Schema, model, Document, Types } from 'mongoose';
import {
  CleanlinessStandard,
  DietaryPreference,
  SleepSchedule,
  StudentBudget,
  StudentLifestyle,
  VerificationStatus,
} from '@urbanmate/shared';

export interface IStudentProfile extends Document {
  userId: Types.ObjectId;
  collegeId?: Types.ObjectId;
  course?: string;
  graduationYear?: number;
  budget?: StudentBudget;
  lifestyle?: StudentLifestyle;
  verificationStatus: VerificationStatus;
  idCardDocumentUrl?: string;
  createdAt: Date;
  updatedAt: Date;
}

const studentProfileSchema = new Schema<IStudentProfile>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
      index: true,
    },
    collegeId: {
      type: Schema.Types.ObjectId,
      ref: 'College',
      index: true,
    },
    course: {
      type: String,
      trim: true,
    },
    graduationYear: {
      type: Number,
    },
    budget: {
      minRent: { type: Number, default: 0 },
      maxRent: { type: Number },
    },
    lifestyle: {
      diet: {
        type: String,
        enum: Object.values(DietaryPreference),
        default: DietaryPreference.ANY,
      },
      sleepSchedule: {
        type: String,
        enum: Object.values(SleepSchedule),
        default: SleepSchedule.FLEXIBLE,
      },
      cleanliness: {
        type: String,
        enum: Object.values(CleanlinessStandard),
        default: CleanlinessStandard.MODERATE,
      },
      smoking: { type: Boolean, default: false },
      drinking: { type: Boolean, default: false },
    },
    verificationStatus: {
      type: String,
      enum: Object.values(VerificationStatus),
      default: VerificationStatus.UNVERIFIED,
      index: true,
    },
    idCardDocumentUrl: {
      type: String,
    },
  },
  {
    timestamps: true,
  }
);

export const StudentProfile = model<IStudentProfile>(
  'StudentProfile',
  studentProfileSchema
);

