import { describe, it, expect, vi } from 'vitest';
import request from 'supertest';
import { createApp } from '../../src/app.js';
import { signAccessToken } from '../../src/utils/token.js';
import { SavedItemType, ServiceCategory, UserRole } from '@urbanmate/shared';
import { serviceRepository } from '../../src/repositories/serviceRepository.js';
import { savedItemRepository } from '../../src/repositories/savedItemRepository.js';
import { AccommodationListing } from '../../src/models/AccommodationListing.js';
import { City } from '../../src/models/City.js';

describe('Local Services & Saved Items Endpoints', () => {
  const app = createApp();

  const studentToken = signAccessToken({
    userId: '507f1f77bcf86cd799439011',
    email: 'student@example.com',
    role: UserRole.STUDENT,
    isVerified: true,
  });

  const mockCityId = '507f1f77bcf86cd799439022';
  const mockServiceId = '507f1f77bcf86cd799439033';
  const mockListingId = '507f1f77bcf86cd799439044';

  describe('GET /api/v1/services - Public Discovery', () => {
    it('should return paginated local services list', async () => {
      vi.spyOn(serviceRepository, 'find').mockResolvedValueOnce({
        data: [
          {
            _id: mockServiceId,
            providerId: '507f1f77bcf86cd799439099',
            name: 'QuickWash Laundry',
            description: 'Same day wash and fold student laundry service.',
            category: ServiceCategory.LAUNDRY,
            cityId: mockCityId,
            location: { type: 'Point', coordinates: [77.209, 28.69] },
            address: 'Vijay Nagar, Delhi',
            contactNumber: '+919876543211',
            startingPrice: 300,
            deliveryAvailable: true,
            isVerified: true,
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

      const response = await request(app).get('/api/v1/services');

      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('success', true);
      expect(response.body.data[0]).toHaveProperty('name', 'QuickWash Laundry');
    });
  });

  describe('POST /api/v1/services - Provider Creation', () => {
    it('should return 401 when unauthenticated', async () => {
      const response = await request(app).post('/api/v1/services').send({
        name: 'Daily Meal Tiffin',
      });

      expect(response.status).toBe(401);
      expect(response.body.error).toHaveProperty('code', 'UNAUTHORIZED');
    });

    it('should return 201 when authenticated user creates valid service', async () => {
      vi.spyOn(City, 'exists').mockResolvedValueOnce({ _id: mockCityId } as any);
      vi.spyOn(serviceRepository, 'create').mockResolvedValueOnce({
        _id: mockServiceId,
        providerId: '507f1f77bcf86cd799439011',
        name: 'Annapurna Tiffin',
        description: 'Nutritious homestyle meals for college students.',
        category: ServiceCategory.TIFFIN_MEALS,
        cityId: mockCityId,
        location: { type: 'Point', coordinates: [77.209, 28.69] },
        address: 'Kamla Nagar, Delhi',
        contactNumber: '+919876543210',
        startingPrice: 2200,
        deliveryAvailable: true,
        isVerified: false,
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      } as any);

      const response = await request(app)
        .post('/api/v1/services')
        .set('Authorization', `Bearer ${studentToken}`)
        .send({
          name: 'Annapurna Tiffin',
          description: 'Nutritious homestyle meals for college students.',
          category: ServiceCategory.TIFFIN_MEALS,
          cityId: mockCityId,
          location: { type: 'Point', coordinates: [77.209, 28.69] },
          address: 'Kamla Nagar, Delhi',
          contactNumber: '+919876543210',
          startingPrice: 2200,
          deliveryAvailable: true,
        });

      expect(response.status).toBe(201);
      expect(response.body).toHaveProperty('success', true);
      expect(response.body.data).toHaveProperty('name', 'Annapurna Tiffin');
    });
  });

  describe('Saved Items Endpoints (/api/v1/saved)', () => {
    it('should return 401 when accessing bookmarks without auth', async () => {
      const response = await request(app).get('/api/v1/saved');

      expect(response.status).toBe(401);
      expect(response.body.error).toHaveProperty('code', 'UNAUTHORIZED');
    });

    it('should save bookmark when authenticated', async () => {
      vi.spyOn(AccommodationListing, 'exists').mockResolvedValueOnce({
        _id: mockListingId,
      } as any);
      vi.spyOn(savedItemRepository, 'save').mockResolvedValueOnce({} as any);

      const response = await request(app)
        .post('/api/v1/saved')
        .set('Authorization', `Bearer ${studentToken}`)
        .send({
          itemType: SavedItemType.ACCOMMODATION,
          itemId: mockListingId,
        });

      expect(response.status).toBe(201);
      expect(response.body).toHaveProperty('success', true);
      expect(response.body.data).toHaveProperty('saved', true);
    });

    it('should return list of bookmarked items', async () => {
      vi.spyOn(savedItemRepository, 'findByUserId').mockResolvedValueOnce([
        {
          id: 'bookmark_1',
          userId: '507f1f77bcf86cd799439011',
          itemType: SavedItemType.ACCOMMODATION,
          itemId: mockListingId,
          createdAt: new Date().toISOString(),
        },
      ]);

      const response = await request(app)
        .get('/api/v1/saved')
        .set('Authorization', `Bearer ${studentToken}`);

      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('success', true);
      expect(Array.isArray(response.body.data)).toBe(true);
      expect(response.body.data[0]).toHaveProperty('itemType', 'accommodation');
    });

    it('should remove bookmark', async () => {
      vi.spyOn(savedItemRepository, 'remove').mockResolvedValueOnce(true);

      const response = await request(app)
        .delete(`/api/v1/saved/${SavedItemType.ACCOMMODATION}/${mockListingId}`)
        .set('Authorization', `Bearer ${studentToken}`);

      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('success', true);
      expect(response.body.data).toHaveProperty('saved', false);
    });
  });
});

