import {
  CreateStudentProfileInput,
  StudentProfileDTO,
  UpdateStudentProfileInput,
} from '@urbanmate/shared';
import {
  studentProfileRepository,
  StudentProfileRepository,
} from '../repositories/studentProfileRepository.js';
import { College } from '../models/College.js';
import { AppError } from '../utils/errors.js';

export class StudentProfileService {
  constructor(
    private readonly profileRepo: StudentProfileRepository = studentProfileRepository
  ) {}

  async getProfile(userId: string): Promise<StudentProfileDTO | null> {
    const profile = await this.profileRepo.findByUserId(userId);
    if (!profile) {
      return null;
    }
    return this.profileRepo.toDTO(profile);
  }

  async createProfile(
    userId: string,
    input: CreateStudentProfileInput
  ): Promise<StudentProfileDTO> {
    const existing = await this.profileRepo.findByUserId(userId);
    if (existing) {
      throw AppError.conflict(
        'Student profile already exists. Use PATCH to update your details.'
      );
    }

    if (input.collegeId) {
      const collegeExists = await College.exists({ _id: input.collegeId });
      if (!collegeExists) {
        throw AppError.badRequest('Referenced college does not exist');
      }
    }

    const profile = await this.profileRepo.create(userId, input);
    return this.profileRepo.toDTO(profile);
  }

  async updateProfile(
    userId: string,
    input: UpdateStudentProfileInput
  ): Promise<StudentProfileDTO> {
    if (input.collegeId) {
      const collegeExists = await College.exists({ _id: input.collegeId });
      if (!collegeExists) {
        throw AppError.badRequest('Referenced college does not exist');
      }
    }

    const updated = await this.profileRepo.updateByUserId(userId, input);
    if (!updated) {
      // If profile does not exist yet, initialize it
      const created = await this.profileRepo.create(userId, input as CreateStudentProfileInput);
      return this.profileRepo.toDTO(created);
    }

    return this.profileRepo.toDTO(updated);
  }
}

export const studentProfileService = new StudentProfileService();

