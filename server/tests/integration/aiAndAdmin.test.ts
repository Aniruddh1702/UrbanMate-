import { describe, it, expect, vi } from 'vitest';
import request from 'supertest';
import { createApp } from '../../src/app.js';
import { signAccessToken } from '../../src/utils/token.js';
import { UserRole } from '@urbanmate/shared';
import { adminService } from '../../src/services/adminService.js';
import { aiBuddyService } from '../../src/services/ai/aiBuddyService.js';

describe('AI Buddy & Admin Integration Endpoints', () => {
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

  describe('POST /api/v1/ai/chat', () => {
    it('should return 422 if message is empty', async () => {
      const response = await request(app).post('/api/v1/ai/chat').send({
        message: '',
      });

      expect(response.status).toBe(422);
      expect(response.body.error).toHaveProperty('code', 'VALIDATION_ERROR');
    });

    it('should return AI Buddy response with suggestions', async () => {
      vi.spyOn(aiBuddyService, 'processChat').mockResolvedValueOnce({
        conversationId: '550e8400-e29b-41d4-a716-446655440000',
        message: {
          id: 'msg_1',
          role: 'assistant' as any,
          content: 'I found 2 verified PGs near North Campus with double sharing under ₹12,000.',
          timestamp: new Date().toISOString(),
        },
        suggestions: ['Find tiffin services', 'Check metro route'],
      });

      const response = await request(app)
        .post('/api/v1/ai/chat')
        .send({
          message: 'Find me double sharing PGs under 12k',
          language: 'en',
        });

      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('success', true);
      expect(response.body.data).toHaveProperty('conversationId');
      expect(response.body.data.message).toHaveProperty('content');
      expect(Array.isArray(response.body.data.suggestions)).toBe(true);
    });
  });

  describe('Admin Endpoints (/api/v1/admin)', () => {
    it('should return 401 when accessing admin metrics without auth', async () => {
      const response = await request(app).get('/api/v1/admin/metrics');
      expect(response.status).toBe(401);
    });

    it('should return 403 when student tries to access admin metrics', async () => {
      const response = await request(app)
        .get('/api/v1/admin/metrics')
        .set('Authorization', `Bearer ${studentToken}`);

      expect(response.status).toBe(403);
    });

    it('should return 200 with platform metrics when admin requests', async () => {
      vi.spyOn(adminService, 'getMetrics').mockResolvedValueOnce({
        totalUsers: 100,
        verifiedStudents: 45,
        activeAccommodations: 30,
        pendingAccommodationVerifications: 5,
        activeServices: 15,
        pendingReports: 2,
        activeCities: 3,
        totalColleges: 10,
      });

      const response = await request(app)
        .get('/api/v1/admin/metrics')
        .set('Authorization', `Bearer ${adminToken}`);

      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('success', true);
      expect(response.body.data).toHaveProperty('totalUsers', 100);
      expect(response.body.data).toHaveProperty('activeAccommodations', 30);
    });
  });
});

