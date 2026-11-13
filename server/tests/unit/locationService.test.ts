import { describe, it, expect, vi, beforeEach } from 'vitest';
import { LocationService } from '../../src/services/locationService.js';
import { CityRepository } from '../../src/repositories/cityRepository.js';
import { CollegeRepository } from '../../src/repositories/collegeRepository.js';
import { AppError } from '../../src/utils/errors.js';
import { CityDTO, CollegeDTO } from '@urbanmate/shared';

describe('LocationService', () => {
  let cityRepo: CityRepository;
  let collegeRepo: CollegeRepository;
  let service: LocationService;

  const mockCityDTO: CityDTO = {
    id: '507f1f77bcf86cd799439011',
    name: 'Delhi NCR',
    state: 'Delhi',
    location: { type: 'Point', coordinates: [77.209, 28.6139] },
    popularLocalities: ['North Campus', 'Kalu Sarai', 'Satya Niketan'],
    isActive: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  const mockCollegeDTO: CollegeDTO = {
    id: '607f1f77bcf86cd799439022',
    name: 'Delhi University - North Campus',
    cityId: mockCityDTO.id,
    campus: 'North Campus',
    location: { type: 'Point', coordinates: [77.2075, 28.6892] },
    address: 'University Enclave, Delhi',
    isActive: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  beforeEach(() => {
    cityRepo = {
      findAll: vi.fn(),
      findById: vi.fn(),
      findByNameAndState: vi.fn(),
      create: vi.fn(),
      toDTO: vi.fn().mockReturnValue(mockCityDTO),
    } as unknown as CityRepository;

    collegeRepo = {
      findAll: vi.fn(),
      findById: vi.fn(),
      findNearby: vi.fn(),
      create: vi.fn(),
      toDTO: vi.fn().mockReturnValue(mockCollegeDTO),
    } as unknown as CollegeRepository;

    service = new LocationService(cityRepo, collegeRepo);
  });

  describe('getCities', () => {
    it('should return a list of active cities', async () => {
      vi.mocked(cityRepo.findAll).mockResolvedValueOnce([{} as any]);

      const result = await service.getCities();
      expect(result).toHaveLength(1);
      expect(result[0]).toEqual(mockCityDTO);
    });
  });

  describe('createCity', () => {
    it('should throw conflict if city already registered', async () => {
      vi.mocked(cityRepo.findByNameAndState).mockResolvedValueOnce({} as any);

      await expect(
        service.createCity({
          name: 'Delhi NCR',
          state: 'Delhi',
          location: { type: 'Point', coordinates: [77.209, 28.6139] },
          popularLocalities: [],
          isActive: true,
        })
      ).rejects.toThrow(AppError);
    });

    it('should successfully create a new city', async () => {
      vi.mocked(cityRepo.findByNameAndState).mockResolvedValueOnce(null);
      vi.mocked(cityRepo.create).mockResolvedValueOnce({} as any);

      const result = await service.createCity({
        name: 'Delhi NCR',
        state: 'Delhi',
        location: { type: 'Point', coordinates: [77.209, 28.6139] },
        popularLocalities: ['North Campus'],
        isActive: true,
      });

      expect(result).toEqual(mockCityDTO);
    });
  });

  describe('createCollege', () => {
    it('should throw notFound if referenced city does not exist', async () => {
      vi.mocked(cityRepo.findById).mockResolvedValueOnce(null);

      await expect(
        service.createCollege({
          name: 'St. Stephen College',
          cityId: '507f1f77bcf86cd799439099',
          location: { type: 'Point', coordinates: [77.2075, 28.6892] },
          address: 'North Campus',
          isActive: true,
        })
      ).rejects.toThrow(AppError);
    });

    it('should create college when referenced city exists', async () => {
      vi.mocked(cityRepo.findById).mockResolvedValueOnce({} as any);
      vi.mocked(collegeRepo.create).mockResolvedValueOnce({} as any);

      const result = await service.createCollege({
        name: 'St. Stephen College',
        cityId: mockCityDTO.id,
        location: { type: 'Point', coordinates: [77.2075, 28.6892] },
        address: 'North Campus',
        isActive: true,
      });

      expect(result).toEqual(mockCollegeDTO);
    });
  });
});

