import { Request, Response, NextFunction } from 'express';
import { ApiResponseSuccess, StudentProfileDTO } from '@urbanmate/shared';
import {
  studentProfileService,
  StudentProfileService,
} from '../services/studentProfileService.js';
import { AppError } from '../utils/errors.js';

export class StudentProfileController {
  constructor(
    private readonly service: StudentProfileService = studentProfileService
  ) {}

  getProfile = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      if (!req.user) {
        throw AppError.unauthorized('Authentication required');
      }

      const profile = await this.service.getProfile(req.user.userId);

      const response: ApiResponseSuccess<StudentProfileDTO | null> = {
        success: true,
        data: profile,
      };

      res.status(200).json(response);
    } catch (error) {
      next(error);
    }
  };

  createProfile = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      if (!req.user) {
        throw AppError.unauthorized('Authentication required');
      }

      const profile = await this.service.createProfile(
        req.user.userId,
        req.body
      );

      const response: ApiResponseSuccess<StudentProfileDTO> = {
        success: true,
        data: profile,
      };

      res.status(201).json(response);
    } catch (error) {
      next(error);
    }
  };

  updateProfile = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      if (!req.user) {
        throw AppError.unauthorized('Authentication required');
      }

      const profile = await this.service.updateProfile(
        req.user.userId,
        req.body
      );

      const response: ApiResponseSuccess<StudentProfileDTO> = {
        success: true,
        data: profile,
      };

      res.status(200).json(response);
    } catch (error) {
      next(error);
    }
  };
}

export const studentProfileController = new StudentProfileController();

