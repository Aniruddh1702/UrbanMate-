import { Request, Response, NextFunction } from 'express';
import { ApiResponseSuccess, ServiceListingDTO, UserRole } from '@urbanmate/shared';
import {
  localServicesService,
  LocalServicesService,
} from '../services/localServicesService.js';
import { AppError } from '../utils/errors.js';

export class ServiceController {
  constructor(
    private readonly service: LocalServicesService = localServicesService
  ) {}

  search = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const result = await this.service.searchServices(req.query as any);
      const response: ApiResponseSuccess<ServiceListingDTO[]> = {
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
      const service = await this.service.getServiceById(req.params['id']!);
      const response: ApiResponseSuccess<ServiceListingDTO> = {
        success: true,
        data: service,
      };
      res.status(200).json(response);
    } catch (error) {
      next(error);
    }
  };

  create = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      if (!req.user) {
        throw AppError.unauthorized('Authentication required');
      }

      const service = await this.service.createService(
        req.user.userId,
        req.body
      );

      const response: ApiResponseSuccess<ServiceListingDTO> = {
        success: true,
        data: service,
      };
      res.status(201).json(response);
    } catch (error) {
      next(error);
    }
  };

  update = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      if (!req.user) {
        throw AppError.unauthorized('Authentication required');
      }

      const isAdmin = req.user.role === UserRole.ADMIN;
      const updated = await this.service.updateService(
        req.params['id']!,
        req.user.userId,
        req.body,
        isAdmin
      );

      const response: ApiResponseSuccess<ServiceListingDTO> = {
        success: true,
        data: updated,
      };
      res.status(200).json(response);
    } catch (error) {
      next(error);
    }
  };

  delete = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      if (!req.user) {
        throw AppError.unauthorized('Authentication required');
      }

      const isAdmin = req.user.role === UserRole.ADMIN;
      await this.service.deleteService(
        req.params['id']!,
        req.user.userId,
        isAdmin
      );

      const response: ApiResponseSuccess<{ message: string }> = {
        success: true,
        data: { message: 'Service successfully removed' },
      };
      res.status(200).json(response);
    } catch (error) {
      next(error);
    }
  };
}

export const serviceController = new ServiceController();

