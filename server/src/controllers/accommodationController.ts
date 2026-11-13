import { Request, Response, NextFunction } from 'express';
import {
  AccommodationListingDTO,
  ApiResponseSuccess,
  UserRole,
} from '@urbanmate/shared';
import {
  accommodationService,
  AccommodationService,
} from '../services/accommodationService.js';
import { AppError } from '../utils/errors.js';

export class AccommodationController {
  constructor(
    private readonly service: AccommodationService = accommodationService
  ) {}

  search = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      // req.query is validated and coerced by validateRequest
      const result = await this.service.searchAccommodations(req.query as any);
      const response: ApiResponseSuccess<AccommodationListingDTO[]> = {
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
      const listing = await this.service.getAccommodationById(req.params['id']!);
      const response: ApiResponseSuccess<AccommodationListingDTO> = {
        success: true,
        data: listing,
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

      const listing = await this.service.createAccommodation(
        req.user.userId,
        req.body
      );

      const response: ApiResponseSuccess<AccommodationListingDTO> = {
        success: true,
        data: listing,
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
      const listing = await this.service.updateAccommodation(
        req.params['id']!,
        req.user.userId,
        req.body,
        isAdmin
      );

      const response: ApiResponseSuccess<AccommodationListingDTO> = {
        success: true,
        data: listing,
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
      await this.service.deleteAccommodation(
        req.params['id']!,
        req.user.userId,
        isAdmin
      );

      const response: ApiResponseSuccess<{ message: string }> = {
        success: true,
        data: { message: 'Listing successfully removed' },
      };
      res.status(200).json(response);
    } catch (error) {
      next(error);
    }
  };

  verify = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const isVerified = req.body.isVerified ?? true;
      const listing = await this.service.verifyAccommodation(
        req.params['id']!,
        isVerified
      );

      const response: ApiResponseSuccess<AccommodationListingDTO> = {
        success: true,
        data: listing,
      };
      res.status(200).json(response);
    } catch (error) {
      next(error);
    }
  };

  compare = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const listings = await this.service.compareAccommodations(
        req.body.listingIds
      );

      const response: ApiResponseSuccess<AccommodationListingDTO[]> = {
        success: true,
        data: listings,
      };
      res.status(200).json(response);
    } catch (error) {
      next(error);
    }
  };
}

export const accommodationController = new AccommodationController();

