import {
  AccommodationFilterQuery,
  AccommodationListingDTO,
  CreateAccommodationInput,
  UpdateAccommodationInput,
} from '@urbanmate/shared';
import {
  accommodationRepository,
  AccommodationRepository,
  PaginatedResult,
} from '../repositories/accommodationRepository.js';
import { City } from '../models/City.js';
import { College } from '../models/College.js';
import { AppError } from '../utils/errors.js';

export class AccommodationService {
  constructor(
    private readonly repo: AccommodationRepository = accommodationRepository
  ) {}

  async searchAccommodations(
    filters: AccommodationFilterQuery
  ): Promise<PaginatedResult<AccommodationListingDTO>> {
    const result = await this.repo.find(filters);
    return {
      data: result.data.map((l) => this.repo.toDTO(l)),
      meta: result.meta,
    };
  }

  async getAccommodationById(id: string): Promise<AccommodationListingDTO> {
    const listing = await this.repo.findById(id);
    if (!listing || !listing.isActive) {
      throw AppError.notFound('Accommodation listing not found');
    }
    return this.repo.toDTO(listing);
  }

  async createAccommodation(
    ownerId: string,
    input: CreateAccommodationInput
  ): Promise<AccommodationListingDTO> {
    const cityExists = await City.exists({ _id: input.cityId, isActive: true });
    if (!cityExists) {
      throw AppError.badRequest('Referenced city does not exist or is inactive');
    }

    if (input.nearestCollegeId) {
      const collegeExists = await College.exists({
        _id: input.nearestCollegeId,
        isActive: true,
      });
      if (!collegeExists) {
        throw AppError.badRequest('Referenced college does not exist or is inactive');
      }
    }

    const listing = await this.repo.create(ownerId, input);
    return this.repo.toDTO(listing);
  }

  async updateAccommodation(
    id: string,
    requesterId: string,
    input: UpdateAccommodationInput,
    isAdmin = false
  ): Promise<AccommodationListingDTO> {
    const existing = await this.repo.findById(id);
    if (!existing || !existing.isActive) {
      throw AppError.notFound('Accommodation listing not found');
    }

    if (!isAdmin && existing.ownerId.toString() !== requesterId) {
      throw AppError.forbidden('You do not have permission to update this listing');
    }

    if (input.cityId) {
      const cityExists = await City.exists({ _id: input.cityId, isActive: true });
      if (!cityExists) {
        throw AppError.badRequest('Referenced city does not exist');
      }
    }

    if (input.nearestCollegeId) {
      const collegeExists = await College.exists({
        _id: input.nearestCollegeId,
        isActive: true,
      });
      if (!collegeExists) {
        throw AppError.badRequest('Referenced college does not exist');
      }
    }

    const updated = await this.repo.update(id, input);
    if (!updated) {
      throw AppError.notFound('Accommodation listing not found');
    }

    return this.repo.toDTO(updated);
  }

  async deleteAccommodation(
    id: string,
    requesterId: string,
    isAdmin = false
  ): Promise<void> {
    const existing = await this.repo.findById(id);
    if (!existing || !existing.isActive) {
      throw AppError.notFound('Accommodation listing not found');
    }

    if (!isAdmin && existing.ownerId.toString() !== requesterId) {
      throw AppError.forbidden('You do not have permission to delete this listing');
    }

    await this.repo.delete(id);
  }

  async verifyAccommodation(
    id: string,
    isVerified: boolean
  ): Promise<AccommodationListingDTO> {
    const updated = await this.repo.setVerificationStatus(id, isVerified);
    if (!updated) {
      throw AppError.notFound('Accommodation listing not found');
    }
    return this.repo.toDTO(updated);
  }

  async compareAccommodations(
    ids: string[]
  ): Promise<AccommodationListingDTO[]> {
    const listings = await this.repo.findByIds(ids);
    if (listings.length < 2) {
      throw AppError.badRequest(
        'At least 2 active properties are required for a side-by-side comparison'
      );
    }
    return listings.map((l) => this.repo.toDTO(l));
  }
}

export const accommodationService = new AccommodationService();

