import {
  CreateReportInput,
  ReportDTO,
  ReportFilterQuery,
  ResolveReportInput,
} from '@urbanmate/shared';
import { reportRepository, ReportRepository } from '../repositories/reportRepository.js';
import { AppError } from '../utils/errors.js';
import { PaginatedResult } from '../repositories/accommodationRepository.js';

export class ReportService {
  constructor(private readonly repo: ReportRepository = reportRepository) {}

  async submitReport(
    reporterId: string,
    input: CreateReportInput
  ): Promise<ReportDTO> {
    const report = await this.repo.create(reporterId, input);
    return this.repo.toDTO(report);
  }

  async getReports(
    filters: ReportFilterQuery
  ): Promise<PaginatedResult<ReportDTO>> {
    const result = await this.repo.find(filters);
    return {
      data: result.data.map((r) => this.repo.toDTO(r)),
      meta: result.meta,
    };
  }

  async getReportById(
    id: string,
    requesterId: string,
    isModeratorOrAdmin = false
  ): Promise<ReportDTO> {
    const report = await this.repo.findById(id);
    if (!report) {
      throw AppError.notFound('Incident report not found');
    }

    if (!isModeratorOrAdmin && report.reporterId.toString() !== requesterId) {
      throw AppError.forbidden('You do not have permission to view this report');
    }

    return this.repo.toDTO(report);
  }

  async resolveReport(
    id: string,
    moderatorId: string,
    input: ResolveReportInput
  ): Promise<ReportDTO> {
    const updated = await this.repo.resolve(
      id,
      input.status,
      input.moderatorNotes,
      moderatorId
    );

    if (!updated) {
      throw AppError.notFound('Incident report not found');
    }

    return this.repo.toDTO(updated);
  }
}

export const reportService = new ReportService();

