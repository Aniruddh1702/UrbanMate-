import { Types } from 'mongoose';
import { StudentProfile, IStudentProfile } from '../models/StudentProfile.js';
import {
  CreateStudentProfileInput,
  StudentProfileDTO,
  UpdateStudentProfileInput,
  VerificationStatus,
} from '@urbanmate/shared';

export class StudentProfileRepository {
  async findByUserId(userId: string): Promise<IStudentProfile | null> {
    return StudentProfile.findOne({ userId: new Types.ObjectId(userId) })
      .populate('collegeId', 'name campus address')
      .exec();
  }

  async create(
    userId: string,
    data: CreateStudentProfileInput
  ): Promise<IStudentProfile> {
    const profile = new StudentProfile({
      userId: new Types.ObjectId(userId),
      collegeId: data.collegeId ? new Types.ObjectId(data.collegeId) : undefined,
      course: data.course?.trim(),
      graduationYear: data.graduationYear,
      budget: data.budget,
      lifestyle: data.lifestyle,
      verificationStatus: VerificationStatus.UNVERIFIED,
    });
    return profile.save();
  }

  async updateByUserId(
    userId: string,
    data: UpdateStudentProfileInput
  ): Promise<IStudentProfile | null> {
    const updatePayload: Record<string, unknown> = {};

    if (data.collegeId !== undefined) {
      updatePayload['collegeId'] = data.collegeId
        ? new Types.ObjectId(data.collegeId)
        : null;
    }
    if (data.course !== undefined) {
      updatePayload['course'] = data.course?.trim();
    }
    if (data.graduationYear !== undefined) {
      updatePayload['graduationYear'] = data.graduationYear;
    }
    if (data.budget !== undefined) {
      updatePayload['budget'] = data.budget;
    }
    if (data.lifestyle !== undefined) {
      updatePayload['lifestyle'] = data.lifestyle;
    }

    return StudentProfile.findOneAndUpdate(
      { userId: new Types.ObjectId(userId) },
      { $set: updatePayload },
      { new: true, runValidators: true }
    )
      .populate('collegeId', 'name campus address')
      .exec();
  }

  toDTO(profile: IStudentProfile): StudentProfileDTO {
    const collegeObj = profile.collegeId as unknown as { _id?: Types.ObjectId; name?: string } | undefined;

    return {
      id: profile._id.toString(),
      userId: profile.userId.toString(),
      collegeId: collegeObj?._id ? collegeObj._id.toString() : profile.collegeId?.toString(),
      collegeName: collegeObj?.name,
      course: profile.course,
      graduationYear: profile.graduationYear,
      budget: profile.budget,
      lifestyle: profile.lifestyle,
      verificationStatus: profile.verificationStatus,
      idCardDocumentUrl: profile.idCardDocumentUrl,
      createdAt: profile.createdAt.toISOString(),
      updatedAt: profile.updatedAt.toISOString(),
    };
  }
}

export const studentProfileRepository = new StudentProfileRepository();

