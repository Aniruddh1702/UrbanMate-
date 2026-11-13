import { Request, Response, NextFunction } from 'express';
import { ApiResponseSuccess, TransportRouteDTO } from '@urbanmate/shared';
import { transportService, TransportService } from '../services/transportService.js';

export class TransportController {
  constructor(
    private readonly service: TransportService = transportService
  ) {}

  getGuidance = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const collegeId = req.query['collegeId'] as string;
      const originLocality = req.query['originLocality'] as string | undefined;

      const routes = await this.service.getTransportGuidance(
        collegeId,
        originLocality
      );

      const response: ApiResponseSuccess<TransportRouteDTO[]> = {
        success: true,
        data: routes,
      };
      res.status(200).json(response);
    } catch (error) {
      next(error);
    }
  };

  createRoute = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const route = await this.service.createRoute(req.body);
      const response: ApiResponseSuccess<TransportRouteDTO> = {
        success: true,
        data: route,
      };
      res.status(201).json(response);
    } catch (error) {
      next(error);
    }
  };
}

export const transportController = new TransportController();

