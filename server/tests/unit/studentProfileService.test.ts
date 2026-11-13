import { describe, it, expect, vi, beforeEach } from 'vitest';
import { StudentProfileService } from '../../src/services/studentProfileService.js';
import { StudentProfileRepository } from '../../src/repositories/studentProfileRepository.js';
import { AppError } from '../../src/utils/errors.js';
import {
  CleanlinessStandard,
  DietaryPreference,
  SleepSchedule,
  VerificationStatus,
} from '@urbanmate/shared';

describe('StudentProfileService', () => {
  let mockRepo: StudentProfileRepository;
  let service: StudentProfileService;

  const mockUserId = '507f1f77bcf86cd799439011';
  const mockProfileDTO = {
    id: '607f1f77bcf86cd799439022',
    userId: mockUserId,
    course: 'B.Tech Computer Science',
    graduationYear: 2027,
    budget: { minRent: 8000, maxRent: 15000 },
    lifestyle: {
      diet: DietaryPreference.VEGETARIAN,
      sleepSchedule: SleepSchedule.NIGHT_OWL,
      cleanliness: CleanlinessStandard.STRICT,
      smoking: false,
      drinking: false,
    },
    verificationStatus: VerificationStatus.UNVERIFIED,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  beforeEach(() => {
    mockRepo = {
      findByUserId: vi.fn(),
      create: vi.fn(),
      updateByUserId: vi.fn(),
      toDTO: vi.fn().mockReturnValue(mockProfileDTO),
    } as unknown as StudentProfileRepository;

    service = new StudentProfileService(mockRepo);
  });

  it('should return null when no profile exists for user', async () => {
    vi.mocked(mockRepo.findByUserId).mockResolvedValueOnce(null);

    const result = await service.getProfile(mockUserId);
    expect(result).toBeNull();
  });

  it('should return profile DTO when profile exists', async () => {
    vi.mocked(mockRepo.findByUserId).mockResolvedValueOnce({} as any);

    const result = await service.getProfile(mockUserId);
    expect(result).toEqual(mockProfileDTO);
  });

  it('should throw conflict if creating a profile when one already exists', async () => {
    vi.mocked(mockRepo.findByUserId).mockResolvedValueOnce({} as any);

    await expect(
      service.createProfile(mockUserId, {
        course: 'B.Com',
      })
    ).rejects.toThrow(AppError);
  });

  it('should successfully create a new profile', async () => {
    vi.mocked(mockRepo.findByUserId).mockResolvedValueOnce(null);
    vi.mocked(mockRepo.create).mockResolvedValueOnce({} as any);

    const result = await service.createProfile(mockUserId, {
      course: 'B.Tech Computer Science',
      budget: { minRent: 8000, maxRent: 15000 },
    });

    expect(result).toEqual(mockProfileDTO);
    expect(mockRepo.create).toHaveBeenCalledWith(mockUserId, {
      course: 'B.Tech Computer Science',
      budget: { minRent: 8000, maxRent: 15000 },
    });
  });
});

