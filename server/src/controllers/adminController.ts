import { Request, Response, NextFunction } from 'express';
import { ApiResponseSuccess, UserRole, UserStatus } from '@urbanmate/shared';
import { adminService, AdminService, AdminMetrics } from '../services/adminService.js';

export class AdminController {
  constructor(private readonly service: AdminService = adminService) {}

  getUsers = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const page = req.query['page'] ? Number(req.query['page']) : 1;
      const limit = req.query['limit'] ? Number(req.query['limit']) : 20;
      const role = req.query['role'] as UserRole | undefined;
      const status = req.query['status'] as UserStatus | undefined;

      const result = await this.service.getUsers(page, limit, role, status);

      res.status(200).json({
        success: true,
        data: result.data,
        meta: result.meta,
      });
    } catch (error) {
      next(error);
    }
  };

  updateRole = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const { role } = req.body;
      const updated = await this.service.updateUserRole(req.params['id']!, role);

      res.status(200).json({
        success: true,
        data: updated,
      });
    } catch (error) {
      next(error);
    }
  };

  updateStatus = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const { status } = req.body;
      const updated = await this.service.updateUserStatus(
        req.params['id']!,
        status
      );

      res.status(200).json({
        success: true,
        data: updated,
      });
    } catch (error) {
      next(error);
    }
  };

  getMetrics = async (
    _req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const metrics = await this.service.getMetrics();
      const response: ApiResponseSuccess<AdminMetrics> = {
        success: true,
        data: metrics,
      };
      res.status(200).json(response);
    } catch (error) {
      next(error);
    }
  };
}

export const adminController = new AdminController();

