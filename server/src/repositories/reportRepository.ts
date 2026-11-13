import { Types, FilterQuery } from 'mongoose';
import { Report, IReport } from '../models/Report.js';
import {
  CreateReportInput,
  ReportDTO,
  ReportFilterQuery,
  ReportStatus,
} from '@urbanmate/shared';
import { PaginatedResult } from './accommodationRepository.js';

export class ReportRepository {
  async create(
    reporterId: string,
    data: CreateReportInput
  ): Promise<IReport> {
    const report = new Report({
      reporterId: new Types.ObjectId(reporterId),
      targetType: data.targetType,
      targetId: data.targetId ? new Types.ObjectId(data.targetId) : undefined,
      reason: data.reason,
      description: data.description.trim(),
      status: ReportStatus.PENDING,
    });
    return report.save();
  }

  async findById(id: string): Promise<IReport | null> {
    return Report.findById(id).exec();
  }

  async find(
    filters: ReportFilterQuery
  ): Promise<PaginatedResult<IReport>> {
    const page = filters.page || 1;
    const limit = filters.limit || 20;
    const skip = (page - 1) * limit;

    const query: FilterQuery<IReport> = {};

    if (filters.status) {
      query.status = filters.status;
    }
    if (filters.targetType) {
      query.targetType = filters.targetType;
    }

    const [data, total] = await Promise.all([
      Report.find(query)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .exec(),
      Report.countDocuments(query).exec(),
    ]);

    return {
      data,
      meta: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit) || 1,
      },
    };
  }

  async resolve(
    id: string,
    status: ReportStatus,
    moderatorNotes?: string,
    resolvedById?: string
  ): Promise<IReport | null> {
    return Report.findByIdAndUpdate(
      id,
      {
        $set: {
          status,
          moderatorNotes,
          resolvedById: resolvedById ? new Types.ObjectId(resolvedById) : undefined,
          resolvedAt: new Date(),
        },
      },
      { new: true }
    ).exec();
  }

  toDTO(report: IReport): ReportDTO {
    return {
      id: report._id.toString(),
      reporterId: report.reporterId.toString(),
      targetType: report.targetType,
      targetId: report.targetId?.toString(),
      reason: report.reason,
      description: report.description,
      status: report.status,
      moderatorNotes: report.moderatorNotes,
      resolvedById: report.resolvedById?.toString(),
      resolvedAt: report.resolvedAt?.toISOString(),
      createdAt: report.createdAt.toISOString(),
      updatedAt: report.updatedAt.toISOString(),
    };
  }
}

export const reportRepository = new ReportRepository();

