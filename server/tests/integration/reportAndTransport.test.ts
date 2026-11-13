import { describe, it, expect, vi } from 'vitest';
import request from 'supertest';
import { createApp } from '../../src/app.js';
import { signAccessToken } from '../../src/utils/token.js';
import {
  ReportReason,
  ReportStatus,
  ReportTargetType,
  TransitMode,
  UserRole,
} from '@urbanmate/shared';
import { reportRepository } from '../../src/repositories/reportRepository.js';
import { transportRepository } from '../../src/repositories/transportRepository.js';
import { College } from '../../src/models/College.js';
import { City } from '../../src/models/City.js';

describe('Reporting & Transport Endpoints', () => {
  const app = createApp();

  const studentToken = signAccessToken({
    userId: '507f1f77bcf86cd799439011',
    email: 'student@example.com',
    role: UserRole.STUDENT,
    isVerified: true,
  });

  const moderatorToken = signAccessToken({
    userId: '507f1f77bcf86cd799439088',
    email: 'moderator@urbanmate.internal',
    role: UserRole.MODERATOR,
    isVerified: true,
  });

  const adminToken = signAccessToken({
    userId: '507f1f77bcf86cd799439099',
    email: 'admin@urbanmate.internal',
    role: UserRole.ADMIN,
    isVerified: true,
  });

  const mockCollegeId = '507f1f77bcf86cd799439022';
  const mockCityId = '507f1f77bcf86cd799439033';
  const mockReportId = '607f1f77bcf86cd799439044';

  describe('Report Endpoints (/api/v1/reports)', () => {
    it('should return 401 when creating report without auth', async () => {
      const response = await request(app).post('/api/v1/reports').send({
        targetType: ReportTargetType.ACCOMMODATION,
        reason: ReportReason.FAKE_LISTING,
        description: 'Listing address does not exist in reality.',
      });

      expect(response.status).toBe(401);
    });

    it('should submit report when authenticated as student', async () => {
      vi.spyOn(reportRepository, 'create').mockResolvedValueOnce({
        _id: mockReportId,
        reporterId: '507f1f77bcf86cd799439011',
        targetType: ReportTargetType.ACCOMMODATION,
        reason: ReportReason.FAKE_LISTING,
        description: 'Listing address does not exist in reality.',
        status: ReportStatus.PENDING,
        createdAt: new Date(),
        updatedAt: new Date(),
      } as any);

      const response = await request(app)
        .post('/api/v1/reports')
        .set('Authorization', `Bearer ${studentToken}`)
        .send({
          targetType: ReportTargetType.ACCOMMODATION,
          reason: ReportReason.FAKE_LISTING,
          description: 'Listing address does not exist in reality.',
        });

      expect(response.status).toBe(201);
      expect(response.body).toHaveProperty('success', true);
      expect(response.body.data).toHaveProperty('status', 'pending');
    });

    it('should forbid students from viewing moderator report queue', async () => {
      const response = await request(app)
        .get('/api/v1/reports')
        .set('Authorization', `Bearer ${studentToken}`);

      expect(response.status).toBe(403);
      expect(response.body.error).toHaveProperty('code', 'FORBIDDEN');
    });

    it('should allow moderator to view report queue', async () => {
      vi.spyOn(reportRepository, 'find').mockResolvedValueOnce({
        data: [
          {
            _id: mockReportId,
            reporterId: '507f1f77bcf86cd799439011',
            targetType: ReportTargetType.ACCOMMODATION,
            reason: ReportReason.FAKE_LISTING,
            description: 'Listing address does not exist.',
            status: ReportStatus.PENDING,
            createdAt: new Date(),
            updatedAt: new Date(),
          } as any,
        ],
        meta: { page: 1, limit: 20, total: 1, totalPages: 1 },
      });

      const response = await request(app)
        .get('/api/v1/reports')
        .set('Authorization', `Bearer ${moderatorToken}`);

      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('success', true);
      expect(Array.isArray(response.body.data)).toBe(true);
    });
  });

  describe('Transport Endpoints (/api/v1/transport)', () => {
    it('should return transit options for student query', async () => {
      vi.spyOn(College, 'exists').mockResolvedValueOnce({ _id: mockCollegeId } as any);
      vi.spyOn(transportRepository, 'find').mockResolvedValueOnce([
        {
          _id: '707f1f77bcf86cd799439055',
          cityId: mockCityId,
          collegeId: mockCollegeId,
          originLocality: 'Hudson Lane',
          destinationCampus: 'North Campus',
          transitModes: [TransitMode.METRO, TransitMode.E_RICKSHAW],
          routeDetails: {
            metroLine: 'Yellow Line',
            nearestStation: 'Vishwavidyalaya',
            busRouteNumbers: [],
            estimatedMinutes: 12,
            approximateFareInr: 20,
            lastMileGuidance: 'Take e-rickshaw for ₹10',
            nightTravelSafetyRating: 5,
            safetyTips: [],
          },
          isActive: true,
          createdAt: new Date(),
          updatedAt: new Date(),
        } as any,
      ]);

      const response = await request(app).get(
        `/api/v1/transport?collegeId=${mockCollegeId}&originLocality=Hudson%20Lane`
      );

      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('success', true);
      expect(response.body.data[0]).toHaveProperty('originLocality', 'Hudson Lane');
    });

    it('should forbid students from adding transport routes', async () => {
      const response = await request(app)
        .post('/api/v1/transport')
        .set('Authorization', `Bearer ${studentToken}`)
        .send({
          cityId: mockCityId,
          collegeId: mockCollegeId,
          originLocality: 'Hudson Lane',
          destinationCampus: 'North Campus',
          transitModes: [TransitMode.METRO],
          routeDetails: {
            estimatedMinutes: 10,
            approximateFareInr: 20,
            lastMileGuidance: 'Walk straight',
            nightTravelSafetyRating: 4,
          },
        });

      expect(response.status).toBe(403);
    });

    it('should allow admin to create transport routes', async () => {
      vi.spyOn(City, 'exists').mockResolvedValueOnce({ _id: mockCityId } as any);
      vi.spyOn(College, 'exists').mockResolvedValueOnce({ _id: mockCollegeId } as any);
      vi.spyOn(transportRepository, 'create').mockResolvedValueOnce({
        _id: '707f1f77bcf86cd799439055',
        cityId: mockCityId,
        collegeId: mockCollegeId,
        originLocality: 'Hudson Lane',
        destinationCampus: 'North Campus',
        transitModes: [TransitMode.METRO],
        routeDetails: {
          estimatedMinutes: 10,
          approximateFareInr: 20,
          lastMileGuidance: 'Walk straight',
          nightTravelSafetyRating: 4,
          busRouteNumbers: [],
          safetyTips: [],
        },
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      } as any);

      const response = await request(app)
        .post('/api/v1/transport')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          cityId: mockCityId,
          collegeId: mockCollegeId,
          originLocality: 'Hudson Lane',
          destinationCampus: 'North Campus',
          transitModes: [TransitMode.METRO],
          routeDetails: {
            estimatedMinutes: 10,
            approximateFareInr: 20,
            lastMileGuidance: 'Walk straight',
            nightTravelSafetyRating: 4,
            busRouteNumbers: [],
            safetyTips: [],
          },
        });

      expect(response.status).toBe(201);
      expect(response.body).toHaveProperty('success', true);
    });
  });
});

