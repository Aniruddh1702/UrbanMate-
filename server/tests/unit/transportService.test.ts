import { describe, it, expect, vi, beforeEach } from 'vitest';
import { TransportService } from '../../src/services/transportService.js';
import { TransportRepository } from '../../src/repositories/transportRepository.js';
import { College } from '../../src/models/College.js';
import { City } from '../../src/models/City.js';
import { AppError } from '../../src/utils/errors.js';
import { TransitMode } from '@urbanmate/shared';

describe('TransportService', () => {
  let repo: TransportRepository;
  let service: TransportService;

  const mockCityId = '507f1f77bcf86cd799439011';
  const mockCollegeId = '607f1f77bcf86cd799439022';

  const mockRouteDTO = {
    id: '707f1f77bcf86cd799439033',
    cityId: mockCityId,
    collegeId: mockCollegeId,
    originLocality: 'Hudson Lane',
    destinationCampus: 'North Campus',
    transitModes: [TransitMode.METRO, TransitMode.E_RICKSHAW],
    routeDetails: {
      metroLine: 'Yellow Line',
      nearestStation: 'Vishwavidyalaya',
      busRouteNumbers: [],
      estimatedMinutes: 15,
      approximateFareInr: 25,
      lastMileGuidance: 'Take ₹10 shared e-rickshaw from Gate 3 directly to faculty gate.',
      nightTravelSafetyRating: 5,
      safetyTips: ['Well-lit student corridor until 11 PM'],
    },
    isActive: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  beforeEach(() => {
    repo = {
      find: vi.fn(),
      create: vi.fn(),
      toDTO: vi.fn().mockReturnValue(mockRouteDTO),
    } as unknown as TransportRepository;

    service = new TransportService(repo);
  });

  describe('getTransportGuidance', () => {
    it('should throw notFound if referenced college does not exist', async () => {
      vi.spyOn(College, 'exists').mockResolvedValueOnce(null as any);

      await expect(
        service.getTransportGuidance(mockCollegeId, 'Hudson Lane')
      ).rejects.toThrow(AppError);
    });

    it('should return transit route options when college exists', async () => {
      vi.spyOn(College, 'exists').mockResolvedValueOnce({ _id: mockCollegeId } as any);
      vi.mocked(repo.find).mockResolvedValueOnce([{} as any]);

      const result = await service.getTransportGuidance(
        mockCollegeId,
        'Hudson Lane'
      );

      expect(result).toHaveLength(1);
      expect(result[0]).toEqual(mockRouteDTO);
    });
  });

  describe('createRoute', () => {
    it('should throw badRequest if city does not exist', async () => {
      vi.spyOn(City, 'exists').mockResolvedValueOnce(null as any);

      await expect(
        service.createRoute({
          cityId: mockCityId,
          collegeId: mockCollegeId,
          originLocality: 'Hudson Lane',
          destinationCampus: 'North Campus',
          transitModes: [TransitMode.METRO],
          routeDetails: {
            estimatedMinutes: 15,
            approximateFareInr: 20,
            lastMileGuidance: 'Walk 500m',
            nightTravelSafetyRating: 4,
            busRouteNumbers: [],
            safetyTips: [],
          },
          isActive: true,
        })
      ).rejects.toThrow(AppError);
    });
  });
});

