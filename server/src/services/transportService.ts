import {
  CreateTransportRouteInput,
  TransportRouteDTO,
} from '@urbanmate/shared';
import {
  transportRepository,
  TransportRepository,
} from '../repositories/transportRepository.js';
import { College } from '../models/College.js';
import { City } from '../models/City.js';
import { AppError } from '../utils/errors.js';

export class TransportService {
  constructor(
    private readonly repo: TransportRepository = transportRepository
  ) {}

  async getTransportGuidance(
    collegeId: string,
    originLocality?: string
  ): Promise<TransportRouteDTO[]> {
    const collegeExists = await College.exists({ _id: collegeId, isActive: true });
    if (!collegeExists) {
      throw AppError.notFound('Target college campus not found');
    }

    const routes = await this.repo.find(collegeId, originLocality);
    return routes.map((r) => this.repo.toDTO(r));
  }

  async createRoute(
    input: CreateTransportRouteInput
  ): Promise<TransportRouteDTO> {
    const cityExists = await City.exists({ _id: input.cityId, isActive: true });
    if (!cityExists) {
      throw AppError.badRequest('Referenced city does not exist');
    }

    const collegeExists = await College.exists({
      _id: input.collegeId,
      isActive: true,
    });
    if (!collegeExists) {
      throw AppError.badRequest('Referenced college does not exist');
    }

    const route = await this.repo.create(input);
    return this.repo.toDTO(route);
  }
}

export const transportService = new TransportService();

