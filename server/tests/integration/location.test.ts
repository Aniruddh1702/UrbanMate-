import { describe, it, expect, vi } from 'vitest';
import request from 'supertest';
import { createApp } from '../../src/app.js';
import { signAccessToken } from '../../src/utils/token.js';
import { UserRole } from '@urbanmate/shared';
import { cityRepository } from '../../src/repositories/cityRepository.js';
import { collegeRepository } from '../../src/repositories/collegeRepository.js';

describe('Location Endpoints (/api/v1/cities & /api/v1/colleges)', () => {
  const app = createApp();

  const studentToken = signAccessToken({
    userId: '507f1f77bcf86cd799439011',
    email: 'student@example.com',
    role: UserRole.STUDENT,
    isVerified: true,
  });

  const adminToken = signAccessToken({
    userId: '507f1f77bcf86cd799439099',
    email: 'admin@urbanmate.internal',
    role: UserRole.ADMIN,
    isVerified: true,
  });

  describe('GET /api/v1/cities - Public', () => {
    it('should allow public access and return active cities', async () => {
      vi.spyOn(cityRepository, 'findAll').mockResolvedValueOnce([
        {
          _id: '507f1f77bcf86cd799439011',
          name: 'Bengaluru',
          state: 'Karnataka',
          location: { type: 'Point', coordinates: [77.5946, 12.9716] },
          popularLocalities: ['Koramangala', 'HSR Layout'],
          isActive: true,
          createdAt: new Date(),
          updatedAt: new Date(),
        } as any,
      ]);

      const response = await request(app).get('/api/v1/cities');

      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('success', true);
      expect(Array.isArray(response.body.data)).toBe(true);
      expect(response.body.data[0]).toHaveProperty('name', 'Bengaluru');
    });
  });

  describe('POST /api/v1/cities - Admin Only', () => {
    it('should return 401 when unauthenticated', async () => {
      const response = await request(app).post('/api/v1/cities').send({
        name: 'Pune',
        state: 'Maharashtra',
        location: { type: 'Point', coordinates: [73.8567, 18.5204] },
      });

      expect(response.status).toBe(401);
      expect(response.body.error).toHaveProperty('code', 'UNAUTHORIZED');
    });

    it('should return 403 when authenticated as a student', async () => {
      const response = await request(app)
        .post('/api/v1/cities')
        .set('Authorization', `Bearer ${studentToken}`)
        .send({
          name: 'Pune',
          state: 'Maharashtra',
          location: { type: 'Point', coordinates: [73.8567, 18.5204] },
        });

      expect(response.status).toBe(403);
      expect(response.body.error).toHaveProperty('code', 'FORBIDDEN');
    });

    it('should return 422 when coordinates are out of valid range', async () => {
      const response = await request(app)
        .post('/api/v1/cities')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          name: 'Invalid City',
          state: 'Unknown',
          location: { type: 'Point', coordinates: [200, 100] }, // Longitude > 180, Latitude > 90
        });

      expect(response.status).toBe(422);
      expect(response.body.error).toHaveProperty('code', 'VALIDATION_ERROR');
    });

    it('should return 201 when admin creates a valid city', async () => {
      vi.spyOn(cityRepository, 'findByNameAndState').mockResolvedValueOnce(null);
      vi.spyOn(cityRepository, 'create').mockResolvedValueOnce({
        _id: '507f1f77bcf86cd799439055',
        name: 'Pune',
        state: 'Maharashtra',
        location: { type: 'Point', coordinates: [73.8567, 18.5204] },
        popularLocalities: ['Kothrud', 'Viman Nagar'],
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      } as any);

      const response = await request(app)
        .post('/api/v1/cities')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          name: 'Pune',
          state: 'Maharashtra',
          location: { type: 'Point', coordinates: [73.8567, 18.5204] },
          popularLocalities: ['Kothrud', 'Viman Nagar'],
        });

      expect(response.status).toBe(201);
      expect(response.body).toHaveProperty('success', true);
      expect(response.body.data).toHaveProperty('name', 'Pune');
    });
  });

  describe('GET /api/v1/colleges - Public', () => {
    it('should allow public access and return colleges', async () => {
      vi.spyOn(collegeRepository, 'findAll').mockResolvedValueOnce([
        {
          _id: '607f1f77bcf86cd799439022',
          name: 'IISc Bengaluru',
          cityId: '507f1f77bcf86cd799439011',
          campus: 'Main Campus',
          location: { type: 'Point', coordinates: [77.5671, 13.0219] },
          address: 'CV Raman Rd, Bengaluru',
          isActive: true,
          createdAt: new Date(),
          updatedAt: new Date(),
        } as any,
      ]);

      const response = await request(app).get('/api/v1/colleges');

      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('success', true);
      expect(response.body.data[0]).toHaveProperty('name', 'IISc Bengaluru');
    });
  });
});

