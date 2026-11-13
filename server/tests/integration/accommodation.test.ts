import { describe, it, expect, vi } from 'vitest';
import request from 'supertest';
import { createApp } from '../../src/app.js';
import { signAccessToken } from '../../src/utils/token.js';
import {
  AccommodationType,
  Amenity,
  TargetGender,
  UserRole,
} from '@urbanmate/shared';
import { accommodationRepository } from '../../src/repositories/accommodationRepository.js';
import { City } from '../../src/models/City.js';

describe('Accommodation Endpoints (/api/v1/accommodations)', () => {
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

  const mockListingId = '507f1f77bcf86cd799439033';
  const mockCityId = '507f1f77bcf86cd799439022';

  describe('GET /api/v1/accommodations - Public Discovery', () => {
    it('should allow public access and return paginated listings with meta', async () => {
      vi.spyOn(accommodationRepository, 'find').mockResolvedValueOnce({
        data: [
          {
            _id: mockListingId,
            ownerId: '507f1f77bcf86cd799439011',
            title: 'Hudson PG for Students',
            description: 'Double sharing rooms with wifi and meals included.',
            type: AccommodationType.PG,
            targetGender: TargetGender.BOYS,
            cityId: mockCityId,
            address: 'Hudson Lane, GTB Nagar',
            locality: 'Hudson Lane',
            location: { type: 'Point', coordinates: [77.209, 28.69] },
            pricing: {
              doubleOccupancyPrice: 10500,
              securityDeposit: 10500,
              noticePeriodDays: 30,
              electricityChargesExtra: false,
            },
            amenities: [Amenity.WIFI, Amenity.FOOD_INCLUDED],
            images: [],
            isVerified: true,
            averageRating: 4.6,
            reviewCount: 15,
            isActive: true,
            createdAt: new Date(),
            updatedAt: new Date(),
          } as any,
        ],
        meta: {
          page: 1,
          limit: 20,
          total: 1,
          totalPages: 1,
        },
      });

      const response = await request(app).get(
        '/api/v1/accommodations?page=1&limit=20&sortBy=newest'
      );

      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('success', true);
      expect(response.body).toHaveProperty('meta');
      expect(response.body.meta).toHaveProperty('total', 1);
      expect(Array.isArray(response.body.data)).toBe(true);
      expect(response.body.data[0]).toHaveProperty('title', 'Hudson PG for Students');
    });
  });

  describe('GET /api/v1/accommodations/:id', () => {
    it('should return 404 when listing does not exist', async () => {
      vi.spyOn(accommodationRepository, 'findById').mockResolvedValueOnce(null);

      const response = await request(app).get(
        '/api/v1/accommodations/507f1f77bcf86cd799439099'
      );

      expect(response.status).toBe(404);
      expect(response.body.error).toHaveProperty('code', 'NOT_FOUND');
    });
  });

  describe('POST /api/v1/accommodations - Creation', () => {
    it('should return 401 when unauthenticated', async () => {
      const response = await request(app).post('/api/v1/accommodations').send({
        title: 'New Student PG',
      });

      expect(response.status).toBe(401);
      expect(response.body.error).toHaveProperty('code', 'UNAUTHORIZED');
    });

    it('should return 201 when authenticated user creates valid listing', async () => {
      vi.spyOn(City, 'exists').mockResolvedValueOnce({ _id: mockCityId } as any);
      vi.spyOn(accommodationRepository, 'create').mockResolvedValueOnce({
        _id: mockListingId,
        ownerId: '507f1f77bcf86cd799439011',
        title: 'Verified North Campus Hostel',
        description: 'Single and double rooms near metro station.',
        type: AccommodationType.HOSTEL,
        targetGender: TargetGender.CO_ED,
        cityId: mockCityId,
        address: 'Vishwavidyalaya Metro Road',
        locality: 'Vishwavidyalaya',
        location: { type: 'Point', coordinates: [77.21, 28.695] },
        pricing: {
          singleOccupancyPrice: 15000,
          doubleOccupancyPrice: 11000,
          securityDeposit: 11000,
          noticePeriodDays: 30,
          electricityChargesExtra: false,
        },
        amenities: [Amenity.WIFI, Amenity.AC],
        images: [],
        isVerified: false,
        averageRating: 0,
        reviewCount: 0,
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      } as any);

      const response = await request(app)
        .post('/api/v1/accommodations')
        .set('Authorization', `Bearer ${studentToken}`)
        .send({
          title: 'Verified North Campus Hostel',
          description: 'Single and double rooms near metro station.',
          type: AccommodationType.HOSTEL,
          targetGender: TargetGender.CO_ED,
          cityId: mockCityId,
          address: 'Vishwavidyalaya Metro Road',
          locality: 'Vishwavidyalaya',
          location: { type: 'Point', coordinates: [77.21, 28.695] },
          pricing: {
            singleOccupancyPrice: 15000,
            doubleOccupancyPrice: 11000,
            securityDeposit: 11000,
            noticePeriodDays: 30,
            electricityChargesExtra: false,
          },
          amenities: [Amenity.WIFI, Amenity.AC],
        });

      expect(response.status).toBe(201);
      expect(response.body).toHaveProperty('success', true);
      expect(response.body.data).toHaveProperty('title', 'Verified North Campus Hostel');
    });
  });

  describe('POST /api/v1/accommodations/compare', () => {
    it('should return 422 when fewer than 2 properties are provided', async () => {
      const response = await request(app)
        .post('/api/v1/accommodations/compare')
        .send({
          listingIds: [mockListingId], // Only 1 id
        });

      expect(response.status).toBe(422);
      expect(response.body.error).toHaveProperty('code', 'VALIDATION_ERROR');
    });
  });

  describe('POST /api/v1/accommodations/:id/verify - Admin Only', () => {
    it('should return 403 when attempted by non-admin student', async () => {
      const response = await request(app)
        .post(`/api/v1/accommodations/${mockListingId}/verify`)
        .set('Authorization', `Bearer ${studentToken}`)
        .send({ isVerified: true });

      expect(response.status).toBe(403);
      expect(response.body.error).toHaveProperty('code', 'FORBIDDEN');
    });
  });
});

