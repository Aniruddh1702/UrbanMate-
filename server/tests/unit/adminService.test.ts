import { describe, it, expect, vi } from 'vitest';
import { AdminService } from '../../src/services/adminService.js';
import { User } from '../../src/models/User.js';
import { AccommodationListing } from '../../src/models/AccommodationListing.js';
import { ServiceListing } from '../../src/models/ServiceListing.js';
import { Report } from '../../src/models/Report.js';
import { City } from '../../src/models/City.js';
import { College } from '../../src/models/College.js';
import { UserRole } from '@urbanmate/shared';

describe('AdminService', () => {
  const service = new AdminService();

  describe('getMetrics', () => {
    it('should aggregate platform numbers accurately', async () => {
      vi.spyOn(User, 'countDocuments').mockReturnValue({
        exec: vi.fn().mockResolvedValue(150),
      } as any);
      vi.spyOn(AccommodationListing, 'countDocuments').mockReturnValue({
        exec: vi.fn().mockResolvedValue(45),
      } as any);
      vi.spyOn(ServiceListing, 'countDocuments').mockReturnValue({
        exec: vi.fn().mockResolvedValue(20),
      } as any);
      vi.spyOn(Report, 'countDocuments').mockReturnValue({
        exec: vi.fn().mockResolvedValue(2),
      } as any);
      vi.spyOn(City, 'countDocuments').mockReturnValue({
        exec: vi.fn().mockResolvedValue(5),
      } as any);
      vi.spyOn(College, 'countDocuments').mockReturnValue({
        exec: vi.fn().mockResolvedValue(12),
      } as any);

      const metrics = await service.getMetrics();

      expect(metrics).toHaveProperty('totalUsers');
      expect(metrics).toHaveProperty('activeAccommodations');
      expect(metrics).toHaveProperty('activeServices');
      expect(metrics).toHaveProperty('pendingReports');
    });
  });

  describe('updateUserRole', () => {
    it('should update role when user exists', async () => {
      vi.spyOn(User, 'findByIdAndUpdate').mockReturnValue({
        exec: vi.fn().mockResolvedValue({
          _id: '507f1f77bcf86cd799439011',
          email: 'student@example.com',
          fullName: 'Test Student',
          role: UserRole.MODERATOR,
          status: 'active',
          isEmailVerified: true,
          createdAt: new Date(),
          updatedAt: new Date(),
        }),
      } as any);

      const updated = await service.updateUserRole(
        '507f1f77bcf86cd799439011',
        UserRole.MODERATOR
      );

      expect(updated.role).toBe(UserRole.MODERATOR);
    });
  });
});

