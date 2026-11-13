import { describe, it, expect, vi, beforeEach } from 'vitest';
import { AccommodationService } from '../../src/services/accommodationService.js';
import { AccommodationRepository } from '../../src/repositories/accommodationRepository.js';
import { City } from '../../src/models/City.js';
import { AppError } from '../../src/utils/errors.js';
import {
  AccommodationType,
  Amenity,
  TargetGender,
} from '@urbanmate/shared';

describe('AccommodationService', () => {
  let repo: AccommodationRepository;
  let service: AccommodationService;

  const mockOwnerId = '507f1f77bcf86cd799439011';
  const mockCityId = '507f1f77bcf86cd799439022';
  const mockListingId = '507f1f77bcf86cd799439033';

  const mockListingDTO = {
    id: mockListingId,
    ownerId: mockOwnerId,
    title: 'North Campus Student PG',
    description: 'Comfortable double sharing rooms with high speed wifi and meal plan.',
    type: AccommodationType.PG,
    targetGender: TargetGender.BOYS,
    cityId: mockCityId,
    address: 'Hudson Lane, Delhi',
    locality: 'Hudson Lane',
    location: { type: 'Point' as const, coordinates: [77.209, 28.69] as [number, number] },
    pricing: {
      doubleOccupancyPrice: 11000,
      securityDeposit: 11000,
      noticePeriodDays: 30,
      electricityChargesExtra: false,
    },
    amenities: [Amenity.WIFI, Amenity.FOOD_INCLUDED],
    images: [],
    isVerified: true,
    averageRating: 4.5,
    reviewCount: 12,
    isActive: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  beforeEach(() => {
    repo = {
      find: vi.fn(),
      findById: vi.fn(),
      findByIds: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
      delete: vi.fn(),
      setVerificationStatus: vi.fn(),
      toDTO: vi.fn().mockReturnValue(mockListingDTO),
    } as unknown as AccommodationRepository;

    service = new AccommodationService(repo);
  });

  describe('getAccommodationById', () => {
    it('should return listing DTO when listing exists and is active', async () => {
      vi.mocked(repo.findById).mockResolvedValueOnce({ isActive: true } as any);

      const result = await service.getAccommodationById(mockListingId);
      expect(result).toEqual(mockListingDTO);
    });

    it('should throw notFound if listing does not exist', async () => {
      vi.mocked(repo.findById).mockResolvedValueOnce(null);

      await expect(service.getAccommodationById(mockListingId)).rejects.toThrow(
        AppError
      );
    });
  });

  describe('createAccommodation', () => {
    it('should throw badRequest if referenced city does not exist', async () => {
      vi.spyOn(City, 'exists').mockResolvedValueOnce(null as any);

      await expect(
        service.createAccommodation(mockOwnerId, {
          title: 'North Campus Student PG',
          description: 'Comfortable double sharing rooms with wifi.',
          type: AccommodationType.PG,
          targetGender: TargetGender.BOYS,
          cityId: mockCityId,
          address: 'Hudson Lane, Delhi',
          locality: 'Hudson Lane',
          location: { type: 'Point', coordinates: [77.209, 28.69] },
          pricing: {
            doubleOccupancyPrice: 11000,
            securityDeposit: 11000,
            noticePeriodDays: 30,
            electricityChargesExtra: false,
          },
          amenities: [Amenity.WIFI],
          images: [],
        })
      ).rejects.toThrow(AppError);
    });
  });

  describe('updateAccommodation', () => {
    it('should forbid updates from users who do not own the property', async () => {
      vi.mocked(repo.findById).mockResolvedValueOnce({
        _id: mockListingId,
        ownerId: { toString: () => 'different_owner_id' },
        isActive: true,
      } as any);

      await expect(
        service.updateAccommodation(
          mockListingId,
          mockOwnerId, // not the owner
          { title: 'New Title' },
          false // not admin
        )
      ).rejects.toThrow(AppError);
    });
  });

  describe('compareAccommodations', () => {
    it('should throw badRequest if fewer than 2 properties are found', async () => {
      vi.mocked(repo.findByIds).mockResolvedValueOnce([{} as any]); // Only 1 found

      await expect(
        service.compareAccommodations([mockListingId, 'other_id'])
      ).rejects.toThrow(AppError);
    });

    it('should return multiple properties for comparison', async () => {
      vi.mocked(repo.findByIds).mockResolvedValueOnce([{} as any, {} as any]);

      const result = await service.compareAccommodations([
        mockListingId,
        'other_id',
      ]);
      expect(result).toHaveLength(2);
    });
  });
});

