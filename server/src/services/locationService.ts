import {
  CityDTO,
  CollegeDTO,
  CreateCityInput,
  CreateCollegeInput,
} from '@urbanmate/shared';
import { cityRepository, CityRepository } from '../repositories/cityRepository.js';
import {
  collegeRepository,
  CollegeRepository,
} from '../repositories/collegeRepository.js';
import { AppError } from '../utils/errors.js';

export class LocationService {
  constructor(
    private readonly cityRepo: CityRepository = cityRepository,
    private readonly collegeRepo: CollegeRepository = collegeRepository
  ) {}

  async getCities(): Promise<CityDTO[]> {
    const cities = await this.cityRepo.findAll(true);
    return cities.map((c) => this.cityRepo.toDTO(c));
  }

  async createCity(input: CreateCityInput): Promise<CityDTO> {
    const existing = await this.cityRepo.findByNameAndState(
      input.name,
      input.state
    );
    if (existing) {
      throw AppError.conflict(
        `City '${input.name}' in state '${input.state}' is already registered`
      );
    }

    const city = await this.cityRepo.create(input);
    return this.cityRepo.toDTO(city);
  }

  async getColleges(cityId?: string): Promise<CollegeDTO[]> {
    if (cityId) {
      const city = await this.cityRepo.findById(cityId);
      if (!city) {
        throw AppError.notFound('Referenced city not found');
      }
    }

    const colleges = await this.collegeRepo.findAll(cityId, true);
    return colleges.map((c) => this.collegeRepo.toDTO(c));
  }

  async createCollege(input: CreateCollegeInput): Promise<CollegeDTO> {
    const city = await this.cityRepo.findById(input.cityId);
    if (!city) {
      throw AppError.notFound('Referenced city does not exist');
    }

    const college = await this.collegeRepo.create(input);
    return this.collegeRepo.toDTO(college);
  }

  async getNearbyColleges(
    longitude: number,
    latitude: number,
    maxDistanceMeters = 20000
  ): Promise<CollegeDTO[]> {
    const colleges = await this.collegeRepo.findNearby(
      longitude,
      latitude,
      maxDistanceMeters
    );
    return colleges.map((c) => this.collegeRepo.toDTO(c));
  }
}

export const locationService = new LocationService();

