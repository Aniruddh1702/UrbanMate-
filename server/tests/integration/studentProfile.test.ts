import { describe, it, expect, vi } from 'vitest';
import request from 'supertest';
import { createApp } from '../../src/app.js';
import { signAccessToken } from '../../src/utils/token.js';
import {
  CleanlinessStandard,
  DietaryPreference,
  SleepSchedule,
  UserRole,
  VerificationStatus,
} from '@urbanmate/shared';
import { studentProfileRepository } from '../../src/repositories/studentProfileRepository.js';

describe('Student Profile Endpoints (/api/v1/profile)', () => {
  const app = createApp();

  const mockUserId = '507f1f77bcf86cd799439011';
  const validToken = signAccessToken({
    userId: mockUserId,
    email: 'riya@student.ac.in',
    role: UserRole.STUDENT,
    isVerified: true,
  });

  describe('GET /api/v1/profile', () => {
    it('should return 401 when no auth token is provided', async () => {
      const response = await request(app).get('/api/v1/profile');

      expect(response.status).toBe(401);
      expect(response.body.error).toHaveProperty('code', 'UNAUTHORIZED');
    });

    it('should return 200 with profile data for authenticated student', async () => {
      vi.spyOn(studentProfileRepository, 'findByUserId').mockResolvedValueOnce({
        _id: '607f1f77bcf86cd799439022',
        userId: mockUserId,
        course: 'BA Economics',
        graduationYear: 2026,
        budget: { minRent: 10000, maxRent: 18000 },
        lifestyle: {
          diet: DietaryPreference.VEGETARIAN,
          sleepSchedule: SleepSchedule.EARLY_BIRD,
          cleanliness: CleanlinessStandard.MODERATE,
          smoking: false,
          drinking: false,
        },
        verificationStatus: VerificationStatus.UNVERIFIED,
        createdAt: new Date('2026-01-01'),
        updatedAt: new Date('2026-01-01'),
      } as any);

      const response = await request(app)
        .get('/api/v1/profile')
        .set('Authorization', `Bearer ${validToken}`);

      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('success', true);
      expect(response.body.data).toHaveProperty('course', 'BA Economics');
      expect(response.body.data.budget).toHaveProperty('maxRent', 18000);
    });
  });

  describe('POST /api/v1/profile - Validation', () => {
    it('should return 422 when maxRent is less than minRent in budget', async () => {
      const response = await request(app)
        .post('/api/v1/profile')
        .set('Authorization', `Bearer ${validToken}`)
        .send({
          course: 'B.Sc Physics',
          budget: {
            minRent: 20000,
            maxRent: 15000, // Invalid: maxRent < minRent
          },
        });

      expect(response.status).toBe(422);
      expect(response.body.error).toHaveProperty('code', 'VALIDATION_ERROR');
    });

    it('should return 201 when creating a valid student profile', async () => {
      vi.spyOn(studentProfileRepository, 'findByUserId').mockResolvedValueOnce(null);
      vi.spyOn(studentProfileRepository, 'create').mockResolvedValueOnce({
        _id: '607f1f77bcf86cd799439022',
        userId: mockUserId,
        course: 'B.Sc Physics',
        graduationYear: 2027,
        budget: { minRent: 10000, maxRent: 18000 },
        lifestyle: {
          diet: DietaryPreference.ANY,
          sleepSchedule: SleepSchedule.FLEXIBLE,
          cleanliness: CleanlinessStandard.MODERATE,
          smoking: false,
          drinking: false,
        },
        verificationStatus: VerificationStatus.UNVERIFIED,
        createdAt: new Date(),
        updatedAt: new Date(),
      } as any);

      const response = await request(app)
        .post('/api/v1/profile')
        .set('Authorization', `Bearer ${validToken}`)
        .send({
          course: 'B.Sc Physics',
          graduationYear: 2027,
          budget: {
            minRent: 10000,
            maxRent: 18000,
          },
        });

      expect(response.status).toBe(201);
      expect(response.body).toHaveProperty('success', true);
      expect(response.body.data).toHaveProperty('course', 'B.Sc Physics');
    });
  });
});

