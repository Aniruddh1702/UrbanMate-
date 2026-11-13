import { UserRole, UserStatus, UserDTO } from '@urbanmate/shared';
import { User } from '../models/User.js';
import { AccommodationListing } from '../models/AccommodationListing.js';
import { ServiceListing } from '../models/ServiceListing.js';
import { Report } from '../models/Report.js';
import { City } from '../models/City.js';
import { College } from '../models/College.js';
import { AppError } from '../utils/errors.js';
import { PaginatedResult } from '../repositories/accommodationRepository.js';
import { userRepository } from '../repositories/userRepository.js';

export interface AdminMetrics {
  totalUsers: number;
  verifiedStudents: number;
  activeAccommodations: number;
  pendingAccommodationVerifications: number;
  activeServices: number;
  pendingReports: number;
  activeCities: number;
  totalColleges: number;
}

export class AdminService {
  async getUsers(
    page = 1,
    limit = 20,
    role?: UserRole,
    status?: UserStatus
  ): Promise<PaginatedResult<UserDTO>> {
    const skip = (page - 1) * limit;
    const query: Record<string, unknown> = {};

    if (role) query['role'] = role;
    if (status) query['status'] = status;

    const [users, total] = await Promise.all([
      User.find(query).sort({ createdAt: -1 }).skip(skip).limit(limit).exec(),
      User.countDocuments(query).exec(),
    ]);

    return {
      data: users.map((u) => userRepository.toDTO(u)),
      meta: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit) || 1,
      },
    };
  }

  async updateUserRole(userId: string, role: UserRole): Promise<UserDTO> {
    const user = await User.findByIdAndUpdate(
      userId,
      { $set: { role } },
      { new: true }
    ).exec();

    if (!user) {
      throw AppError.notFound('User not found');
    }

    return userRepository.toDTO(user);
  }

  async updateUserStatus(userId: string, status: UserStatus): Promise<UserDTO> {
    const user = await User.findByIdAndUpdate(
      userId,
      { $set: { status } },
      { new: true }
    ).exec();

    if (!user) {
      throw AppError.notFound('User not found');
    }

    return userRepository.toDTO(user);
  }

  async getMetrics(): Promise<AdminMetrics> {
    const [
      totalUsers,
      verifiedStudents,
      activeAccommodations,
      pendingAccommodationVerifications,
      activeServices,
      pendingReports,
      activeCities,
      totalColleges,
    ] = await Promise.all([
      User.countDocuments().exec(),
      User.countDocuments({ role: UserRole.VERIFIED_STUDENT }).exec(),
      AccommodationListing.countDocuments({ isActive: true }).exec(),
      AccommodationListing.countDocuments({ isVerified: false, isActive: true }).exec(),
      ServiceListing.countDocuments({ isActive: true }).exec(),
      Report.countDocuments({ status: 'pending' }).exec(),
      City.countDocuments({ isActive: true }).exec(),
      College.countDocuments({ isActive: true }).exec(),
    ]);

    return {
      totalUsers,
      verifiedStudents,
      activeAccommodations,
      pendingAccommodationVerifications,
      activeServices,
      pendingReports,
      activeCities,
      totalColleges,
    };
  }
}

export const adminService = new AdminService();
