import { Request, Response, NextFunction } from 'express';
import { ApiResponseSuccess, SavedItemDTO, SavedItemType } from '@urbanmate/shared';
import { savedItemService, SavedItemService } from '../services/savedItemService.js';
import { AppError } from '../utils/errors.js';

export class SavedItemController {
  constructor(
    private readonly service: SavedItemService = savedItemService
  ) {}

  getSaved = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      if (!req.user) {
        throw AppError.unauthorized('Authentication required');
      }

      const items = await this.service.getSavedItems(req.user.userId);
      const response: ApiResponseSuccess<SavedItemDTO[]> = {
        success: true,
        data: items,
      };
      res.status(200).json(response);
    } catch (error) {
      next(error);
    }
  };

  save = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      if (!req.user) {
        throw AppError.unauthorized('Authentication required');
      }

      const result = await this.service.saveItem(
        req.user.userId,
        req.body.itemType,
        req.body.itemId
      );

      const response: ApiResponseSuccess<{ message: string; saved: boolean }> = {
        success: true,
        data: result,
      };
      res.status(201).json(response);
    } catch (error) {
      next(error);
    }
  };

  remove = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      if (!req.user) {
        throw AppError.unauthorized('Authentication required');
      }

      const itemType = req.params['itemType'] as SavedItemType;
      const itemId = req.params['itemId']!;

      const result = await this.service.removeItem(
        req.user.userId,
        itemType,
        itemId
      );

      const response: ApiResponseSuccess<{ message: string; saved: boolean }> = {
        success: true,
        data: result,
      };
      res.status(200).json(response);
    } catch (error) {
      next(error);
    }
  };
}

export const savedItemController = new SavedItemController();

