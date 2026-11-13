import { describe, it, expect, vi, beforeEach } from 'vitest';
import { ReportService } from '../../src/services/reportService.js';
import { ReportRepository } from '../../src/repositories/reportRepository.js';
import { AppError } from '../../src/utils/errors.js';
import {
  ReportReason,
  ReportStatus,
  ReportTargetType,
} from '@urbanmate/shared';

describe('ReportService', () => {
  let repo: ReportRepository;
  let service: ReportService;

  const mockReporterId = '507f1f77bcf86cd799439011';
  const mockReportId = '607f1f77bcf86cd799439022';

  const mockReportDTO = {
    id: mockReportId,
    reporterId: mockReporterId,
    targetType: ReportTargetType.ACCOMMODATION,
    targetId: '707f1f77bcf86cd799439033',
    reason: ReportReason.MISLEADING_PHOTOS,
    description: 'The photos on the app show air conditioning but actual PG has only fans.',
    status: ReportStatus.PENDING,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  beforeEach(() => {
    repo = {
      create: vi.fn(),
      findById: vi.fn(),
      find: vi.fn(),
      resolve: vi.fn(),
      toDTO: vi.fn().mockReturnValue(mockReportDTO),
    } as unknown as ReportRepository;

    service = new ReportService(repo);
  });

  describe('submitReport', () => {
    it('should create and return new report DTO', async () => {
      vi.mocked(repo.create).mockResolvedValueOnce({} as any);

      const result = await service.submitReport(mockReporterId, {
        targetType: ReportTargetType.ACCOMMODATION,
        targetId: '707f1f77bcf86cd799439033',
        reason: ReportReason.MISLEADING_PHOTOS,
        description: 'The photos on the app show air conditioning but actual PG has only fans.',
      });

      expect(result).toEqual(mockReportDTO);
    });
  });

  describe('getReportById', () => {
    it('should allow original reporter to view report', async () => {
      vi.mocked(repo.findById).mockResolvedValueOnce({
        reporterId: { toString: () => mockReporterId },
      } as any);

      const result = await service.getReportById(mockReportId, mockReporterId, false);
      expect(result).toEqual(mockReportDTO);
    });

    it('should forbid other students from viewing another user report', async () => {
      vi.mocked(repo.findById).mockResolvedValueOnce({
        reporterId: { toString: () => mockReporterId },
      } as any);

      await expect(
        service.getReportById(mockReportId, 'different_user_id', false)
      ).rejects.toThrow(AppError);
    });

    it('should allow moderator to view any report', async () => {
      vi.mocked(repo.findById).mockResolvedValueOnce({
        reporterId: { toString: () => mockReporterId },
      } as any);

      const result = await service.getReportById(mockReportId, 'mod_user_id', true);
      expect(result).toEqual(mockReportDTO);
    });
  });

  describe('resolveReport', () => {
    it('should update report status to resolved', async () => {
      vi.mocked(repo.resolve).mockResolvedValueOnce({} as any);

      const result = await service.resolveReport(mockReportId, 'mod_user_id', {
        status: ReportStatus.RESOLVED,
        moderatorNotes: 'Landlord warned and updated photos required.',
      });

      expect(result).toEqual(mockReportDTO);
    });
  });
});

