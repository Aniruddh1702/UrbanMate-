import { describe, it, expect, vi } from 'vitest';
import request from 'supertest';
import { createApp } from '../../src/app.js';
import { signAccessToken } from '../../src/utils/token.js';
import { UserRole, UserStatus } from '@urbanmate/shared';
import { userRepository } from '../../src/repositories/userRepository.js';

describe('Auth Endpoints (/api/v1/auth)', () => {
  const app = createApp();

  describe('POST /api/v1/auth/register - Validation', () => {
    it('should return 422 when password does not meet complexity requirements', async () => {
      const response = await request(app).post('/api/v1/auth/register').send({
        email: 'student@example.com',
        password: 'weak',
        fullName: 'Aarav Patel',
      });

      expect(response.status).toBe(422);
      expect(response.body).toHaveProperty('success', false);
      expect(response.body.error).toHaveProperty('code', 'VALIDATION_ERROR');
      expect(response.body.error.details).toBeDefined();
    });

    it('should return 422 when email is missing or invalid', async () => {
      const response = await request(app).post('/api/v1/auth/register').send({
        email: 'not-an-email',
        password: 'ValidPassword123',
        fullName: 'Aarav Patel',
      });

      expect(response.status).toBe(422);
      expect(response.body.error).toHaveProperty('code', 'VALIDATION_ERROR');
    });
  });

  describe('POST /api/v1/auth/login - Validation', () => {
    it('should return 422 when email is missing', async () => {
      const response = await request(app).post('/api/v1/auth/login').send({
        password: 'SomePassword123',
      });

      expect(response.status).toBe(422);
      expect(response.body.error).toHaveProperty('code', 'VALIDATION_ERROR');
    });
  });

  describe('GET /api/v1/auth/me - Protected Route', () => {
    it('should return 401 when no token is provided', async () => {
      const response = await request(app).get('/api/v1/auth/me');

      expect(response.status).toBe(401);
      expect(response.body.error).toHaveProperty('code', 'UNAUTHORIZED');
    });

    it('should return 401 when an invalid token is provided', async () => {
      const response = await request(app)
        .get('/api/v1/auth/me')
        .set('Authorization', 'Bearer invalid_token_here');

      expect(response.status).toBe(401);
      expect(response.body.error).toHaveProperty('code', 'UNAUTHORIZED');
    });

    it('should return 200 with user profile when a valid token is provided', async () => {
      const mockUserId = '507f1f77bcf86cd799439011';
      const validToken = signAccessToken({
        userId: mockUserId,
        email: 'aarav@college.ac.in',
        role: UserRole.STUDENT,
        isVerified: true,
      });

      // Mock userRepository.findById to return a user profile
      vi.spyOn(userRepository, 'findById').mockResolvedValueOnce({
        _id: mockUserId,
        email: 'aarav@college.ac.in',
        fullName: 'Aarav Patel',
        role: UserRole.STUDENT,
        status: UserStatus.ACTIVE,
        isEmailVerified: true,
        createdAt: new Date('2026-01-01'),
        updatedAt: new Date('2026-01-01'),
      } as any);

      const response = await request(app)
        .get('/api/v1/auth/me')
        .set('Authorization', `Bearer ${validToken}`);

      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('success', true);
      expect(response.body.data).toHaveProperty('id', mockUserId);
      expect(response.body.data).toHaveProperty('email', 'aarav@college.ac.in');
      expect(response.body.data).toHaveProperty('fullName', 'Aarav Patel');
    });
  });

  describe('POST /api/v1/auth/refresh - Token Rotation', () => {
    it('should return 401 when no refresh token is provided in cookies or body', async () => {
      const response = await request(app).post('/api/v1/auth/refresh').send({});

      expect(response.status).toBe(401);
      expect(response.body.error).toHaveProperty('code', 'UNAUTHORIZED');
    });
  });
});

