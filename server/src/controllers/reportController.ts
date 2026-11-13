import { Request, Response, NextFunction } from 'express';
import { ApiResponseSuccess, ReportDTO, UserRole } from '@urbanmate/shared';
import { reportService, ReportService } from '../services/reportService.js';
import { AppError } from '../utils/errors.js';

export class ReportController {
  constructor(private readonly service: ReportService = reportService) {}

  create = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      if (!req.user) {
        throw AppError.unauthorized('Authentication required');
      }

      const report = await this.service.submitReport(
        req.user.userId,
        req.body
      );

      const response: ApiResponseSuccess<ReportDTO> = {
        success: true,
        data: report,
      };
      res.status(201).json(response);
    } catch (error) {
      next(error);
    }
  };

  list = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const result = await this.service.getReports(req.query as any);
      const response: ApiResponseSuccess<ReportDTO[]> = {
        success: true,
        data: result.data,
        meta: result.meta,
      };
      res.status(200).json(response);
    } catch (error) {
      next(error);
    }
  };

  getById = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      if (!req.user) {
        throw AppError.unauthorized('Authentication required');
      }

      const isModOrAdmin =
        req.user.role === UserRole.MODERATOR ||
        req.user.role === UserRole.ADMIN;

      const report = await this.service.getReportById(
        req.params['id']!,
        req.user.userId,
        isModOrAdmin
      );

      const response: ApiResponseSuccess<ReportDTO> = {
        success: true,
        data: report,
      };
      res.status(200).json(response);
    } catch (error) {
      next(error);
    }
  };

  resolve = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      if (!req.user) {
        throw AppError.unauthorized('Authentication required');
      }

      const report = await this.service.resolveReport(
        req.params['id']!,
        req.user.userId,
        req.body
      );

      const response: ApiResponseSuccess<ReportDTO> = {
        success: true,
        data: report,
      };
      res.status(200).json(response);
    } catch (error) {
      next(error);
    }
  };
}

export const reportController = new ReportController();

