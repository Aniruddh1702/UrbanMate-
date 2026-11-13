import {
  CreateServiceListingInput,
  ServiceFilterQuery,
  ServiceListingDTO,
} from '@urbanmate/shared';
import {
  serviceRepository,
  ServiceRepository,
} from '../repositories/serviceRepository.js';
import { City } from '../models/City.js';
import { AppError } from '../utils/errors.js';
import { PaginatedResult } from '../repositories/accommodationRepository.js';

export class LocalServicesService {
  constructor(
    private readonly repo: ServiceRepository = serviceRepository
  ) {}

  async searchServices(
    filters: ServiceFilterQuery
  ): Promise<PaginatedResult<ServiceListingDTO>> {
    const result = await this.repo.find(filters);
    return {
      data: result.data.map((s) => this.repo.toDTO(s)),
      meta: result.meta,
    };
  }

  async getServiceById(id: string): Promise<ServiceListingDTO> {
    const service = await this.repo.findById(id);
    if (!service || !service.isActive) {
      throw AppError.notFound('Local service listing not found');
    }
    return this.repo.toDTO(service);
  }

  async createService(
    providerId: string,
    input: CreateServiceListingInput
  ): Promise<ServiceListingDTO> {
    const cityExists = await City.exists({ _id: input.cityId, isActive: true });
    if (!cityExists) {
      throw AppError.badRequest('Referenced city does not exist or is inactive');
    }

    const service = await this.repo.create(providerId, input);
    return this.repo.toDTO(service);
  }

  async updateService(
    id: string,
    requesterId: string,
    input: Partial<CreateServiceListingInput>,
    isAdmin = false
  ): Promise<ServiceListingDTO> {
    const existing = await this.repo.findById(id);
    if (!existing || !existing.isActive) {
      throw AppError.notFound('Local service listing not found');
    }

    if (!isAdmin && existing.providerId.toString() !== requesterId) {
      throw AppError.forbidden('You do not have permission to update this service');
    }

    if (input.cityId) {
      const cityExists = await City.exists({ _id: input.cityId, isActive: true });
      if (!cityExists) {
        throw AppError.badRequest('Referenced city does not exist');
      }
    }

    const updated = await this.repo.update(id, input);
    if (!updated) {
      throw AppError.notFound('Local service listing not found');
    }

    return this.repo.toDTO(updated);
  }

  async deleteService(
    id: string,
    requesterId: string,
    isAdmin = false
  ): Promise<void> {
    const existing = await this.repo.findById(id);
    if (!existing || !existing.isActive) {
      throw AppError.notFound('Local service listing not found');
    }

    if (!isAdmin && existing.providerId.toString() !== requesterId) {
      throw AppError.forbidden('You do not have permission to delete this service');
    }

    await this.repo.delete(id);
  }
}

export const localServicesService = new LocalServicesService();

