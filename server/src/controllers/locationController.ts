import { Request, Response, NextFunction } from 'express';
import { ApiResponseSuccess, CityDTO, CollegeDTO } from '@urbanmate/shared';
import { locationService, LocationService } from '../services/locationService.js';

export class LocationController {
  constructor(private readonly service: LocationService = locationService) {}

  getCities = async (
    _req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const cities = await this.service.getCities();
      const response: ApiResponseSuccess<CityDTO[]> = {
        success: true,
        data: cities,
      };
      res.status(200).json(response);
    } catch (error) {
      next(error);
    }
  };

  createCity = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const city = await this.service.createCity(req.body);
      const response: ApiResponseSuccess<CityDTO> = {
        success: true,
        data: city,
      };
      res.status(201).json(response);
    } catch (error) {
      next(error);
    }
  };

  getColleges = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const cityId = req.query['cityId'] as string | undefined;
      const colleges = await this.service.getColleges(cityId);
      const response: ApiResponseSuccess<CollegeDTO[]> = {
        success: true,
        data: colleges,
      };
      res.status(200).json(response);
    } catch (error) {
      next(error);
    }
  };

  createCollege = async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const college = await this.service.createCollege(req.body);
      const response: ApiResponseSuccess<CollegeDTO> = {
        success: true,
        data: college,
      };
      res.status(201).json(response);
    } catch (error) {
      next(error);
    }
  };
}

export const locationController = new LocationController();

