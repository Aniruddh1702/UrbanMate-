import { Types, FilterQuery } from 'mongoose';
import { ServiceListing, IServiceListing } from '../models/ServiceListing.js';
import {
  CreateServiceListingInput,
  ServiceFilterQuery,
  ServiceListingDTO,
} from '@urbanmate/shared';
import { PaginatedResult } from './accommodationRepository.js';

export class ServiceRepository {
  async find(
    filters: ServiceFilterQuery
  ): Promise<PaginatedResult<IServiceListing>> {
    const page = filters.page || 1;
    const limit = filters.limit || 20;
    const skip = (page - 1) * limit;

    const query: FilterQuery<IServiceListing> = { isActive: true };

    if (filters.cityId) {
      query.cityId = new Types.ObjectId(filters.cityId);
    }
    if (filters.category) {
      query.category = filters.category;
    }
    if (filters.deliveryOnly) {
      query.deliveryAvailable = true;
    }

    const hasCoordinates =
      filters.longitude !== undefined && filters.latitude !== undefined;

    if (hasCoordinates) {
      query.location = {
        $nearSphere: {
          $geometry: {
            type: 'Point',
            coordinates: [filters.longitude!, filters.latitude!],
          },
          $maxDistance: filters.maxDistanceMeters || 5000,
        },
      };
    }

    const mongooseQuery = ServiceListing.find(query);
    if (!hasCoordinates) {
      mongooseQuery.sort({ createdAt: -1 });
    }

    const [data, total] = await Promise.all([
      mongooseQuery.skip(skip).limit(limit).exec(),
      ServiceListing.countDocuments(query).exec(),
    ]);

    return {
      data,
      meta: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit) || 1,
      },
    };
  }

  async findById(id: string): Promise<IServiceListing | null> {
    return ServiceListing.findById(id).populate('cityId', 'name state').exec();
  }

  async create(
    providerId: string,
    data: CreateServiceListingInput
  ): Promise<IServiceListing> {
    const service = new ServiceListing({
      providerId: new Types.ObjectId(providerId),
      name: data.name.trim(),
      description: data.description.trim(),
      category: data.category,
      cityId: new Types.ObjectId(data.cityId),
      location: data.location,
      address: data.address.trim(),
      contactNumber: data.contactNumber.trim(),
      startingPrice: data.startingPrice,
      deliveryAvailable: data.deliveryAvailable ?? false,
      isVerified: false,
      isActive: true,
    });
    return service.save();
  }

  async update(
    id: string,
    data: Partial<CreateServiceListingInput>
  ): Promise<IServiceListing | null> {
    const updatePayload: Record<string, unknown> = {};

    if (data.name !== undefined) updatePayload['name'] = data.name.trim();
    if (data.description !== undefined) updatePayload['description'] = data.description.trim();
    if (data.category !== undefined) updatePayload['category'] = data.category;
    if (data.cityId !== undefined) updatePayload['cityId'] = new Types.ObjectId(data.cityId);
    if (data.location !== undefined) updatePayload['location'] = data.location;
    if (data.address !== undefined) updatePayload['address'] = data.address.trim();
    if (data.contactNumber !== undefined) updatePayload['contactNumber'] = data.contactNumber.trim();
    if (data.startingPrice !== undefined) updatePayload['startingPrice'] = data.startingPrice;
    if (data.deliveryAvailable !== undefined) updatePayload['deliveryAvailable'] = data.deliveryAvailable;

    return ServiceListing.findByIdAndUpdate(
      id,
      { $set: updatePayload },
      { new: true, runValidators: true }
    ).exec();
  }

  async delete(id: string): Promise<IServiceListing | null> {
    return ServiceListing.findByIdAndUpdate(
      id,
      { $set: { isActive: false } },
      { new: true }
    ).exec();
  }

  toDTO(service: IServiceListing): ServiceListingDTO {
    return {
      id: service._id.toString(),
      providerId: service.providerId.toString(),
      name: service.name,
      description: service.description,
      category: service.category,
      cityId: service.cityId.toString(),
      location: service.location,
      address: service.address,
      contactNumber: service.contactNumber,
      startingPrice: service.startingPrice,
      deliveryAvailable: service.deliveryAvailable,
      hygieneRating: service.hygieneRating,
      isVerified: service.isVerified,
      isActive: service.isActive,
      createdAt: service.createdAt.toISOString(),
      updatedAt: service.updatedAt.toISOString(),
    };
  }
}

export const serviceRepository = new ServiceRepository();

