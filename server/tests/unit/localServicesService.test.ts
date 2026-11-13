import { describe, it, expect, vi, beforeEach } from 'vitest';
import { LocalServicesService } from '../../src/services/localServicesService.js';
import { ServiceRepository } from '../../src/repositories/serviceRepository.js';
import { City } from '../../src/models/City.js';
import { AppError } from '../../src/utils/errors.js';
import { ServiceCategory } from '@urbanmate/shared';

describe('LocalServicesService', () => {
  let repo: ServiceRepository;
  let service: LocalServicesService;

  const mockProviderId = '507f1f77bcf86cd799439011';
  const mockCityId = '507f1f77bcf86cd799439022';
  const mockServiceId = '507f1f77bcf86cd799439033';

  const mockServiceDTO = {
    id: mockServiceId,
    providerId: mockProviderId,
    name: 'Sharma Healthy Tiffin Service',
    description: 'Pure vegetarian home-style lunch and dinner tiffin.',
    category: ServiceCategory.TIFFIN_MEALS,
    cityId: mockCityId,
    location: { type: 'Point' as const, coordinates: [77.209, 28.69] as [number, number] },
    address: 'Roop Nagar, Delhi',
    contactNumber: '+919876543210',
    startingPrice: 2500,
    deliveryAvailable: true,
    hygieneRating: 4.8,
    isVerified: true,
    isActive: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  beforeEach(() => {
    repo = {
      find: vi.fn(),
      findById: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
      delete: vi.fn(),
      toDTO: vi.fn().mockReturnValue(mockServiceDTO),
    } as unknown as ServiceRepository;

    service = new LocalServicesService(repo);
  });

  describe('getServiceById', () => {
    it('should return service DTO when service exists and is active', async () => {
      vi.mocked(repo.findById).mockResolvedValueOnce({ isActive: true } as any);

      const result = await service.getServiceById(mockServiceId);
      expect(result).toEqual(mockServiceDTO);
    });

    it('should throw notFound if service does not exist', async () => {
      vi.mocked(repo.findById).mockResolvedValueOnce(null);

      await expect(service.getServiceById(mockServiceId)).rejects.toThrow(
        AppError
      );
    });
  });

  describe('createService', () => {
    it('should throw badRequest if referenced city does not exist', async () => {
      vi.spyOn(City, 'exists').mockResolvedValueOnce(null as any);

      await expect(
        service.createService(mockProviderId, {
          name: 'Sharma Healthy Tiffin Service',
          description: 'Pure vegetarian home-style lunch and dinner.',
          category: ServiceCategory.TIFFIN_MEALS,
          cityId: mockCityId,
          location: { type: 'Point', coordinates: [77.209, 28.69] },
          address: 'Roop Nagar, Delhi',
          contactNumber: '+919876543210',
          startingPrice: 2500,
          deliveryAvailable: true,
        })
      ).rejects.toThrow(AppError);
    });

    it('should create service when city exists', async () => {
      vi.spyOn(City, 'exists').mockResolvedValueOnce({ _id: mockCityId } as any);
      vi.mocked(repo.create).mockResolvedValueOnce({} as any);

      const result = await service.createService(mockProviderId, {
        name: 'Sharma Healthy Tiffin Service',
        description: 'Pure vegetarian home-style lunch and dinner.',
        category: ServiceCategory.TIFFIN_MEALS,
        cityId: mockCityId,
        location: { type: 'Point', coordinates: [77.209, 28.69] },
        address: 'Roop Nagar, Delhi',
        contactNumber: '+919876543210',
        startingPrice: 2500,
        deliveryAvailable: true,
      });

      expect(result).toEqual(mockServiceDTO);
    });
  });
});

