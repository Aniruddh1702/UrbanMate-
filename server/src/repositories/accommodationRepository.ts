import { Types, FilterQuery } from 'mongoose';
import {
  AccommodationListing,
  IAccommodationListing,
} from '../models/AccommodationListing.js';
import {
  AccommodationFilterQuery,
  AccommodationListingDTO,
  CreateAccommodationInput,
  UpdateAccommodationInput,
} from '@urbanmate/shared';

export interface PaginatedResult<T> {
  data: T[];
  meta: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export class AccommodationRepository {
  async find(
    filters: AccommodationFilterQuery
  ): Promise<PaginatedResult<IAccommodationListing>> {
    const page = filters.page || 1;
    const limit = filters.limit || 20;
    const skip = (page - 1) * limit;

    const query: FilterQuery<IAccommodationListing> = { isActive: true };

    if (filters.cityId) {
      query.cityId = new Types.ObjectId(filters.cityId);
    }
    if (filters.collegeId) {
      query.nearestCollegeId = new Types.ObjectId(filters.collegeId);
    }
    if (filters.type) {
      query.type = filters.type;
    }
    if (filters.targetGender) {
      query.targetGender = filters.targetGender;
    }

    // Amenities filtering
    if (filters.amenities && filters.amenities.length > 0) {
      query.amenities = { $all: filters.amenities };
    }

    // Budget range filter across occupancy tiers
    if (filters.minPrice !== undefined || filters.maxPrice !== undefined) {
      const priceConditions: Record<string, unknown>[] = [];
      const priceFields = [
        'pricing.doubleOccupancyPrice',
        'pricing.singleOccupancyPrice',
        'pricing.tripleOccupancyPrice',
      ];

      for (const field of priceFields) {
        const cond: Record<string, unknown> = {};
        if (filters.minPrice !== undefined) {
          cond['$gte'] = filters.minPrice;
        }
        if (filters.maxPrice !== undefined) {
          cond['$lte'] = filters.maxPrice;
        }
        priceConditions.push({ [field]: cond });
      }

      query.$or = priceConditions;
    }

    // Geospatial Proximity filter
    const hasCoordinates =
      filters.longitude !== undefined && filters.latitude !== undefined;

    if (hasCoordinates) {
      query.location = {
        $nearSphere: {
          $geometry: {
            type: 'Point',
            coordinates: [filters.longitude!, filters.latitude!],
          },
          $maxDistance: filters.maxDistanceMeters || 10000,
        },
      };
    }

    // Determine Sorting
    let sortOptions: Record<string, 1 | -1> = { createdAt: -1 };
    if (!hasCoordinates) {
      switch (filters.sortBy) {
        case 'price_asc':
          sortOptions = { 'pricing.doubleOccupancyPrice': 1 };
          break;
        case 'price_desc':
          sortOptions = { 'pricing.doubleOccupancyPrice': -1 };
          break;
        case 'rating':
          sortOptions = { averageRating: -1 };
          break;
        case 'newest':
        default:
          sortOptions = { createdAt: -1 };
          break;
      }
    }

    // Execute Query
    const mongooseQuery = AccommodationListing.find(query);
    if (!hasCoordinates) {
      mongooseQuery.sort(sortOptions);
    }

    const [data, total] = await Promise.all([
      mongooseQuery.skip(skip).limit(limit).exec(),
      AccommodationListing.countDocuments(query).exec(),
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

  async findById(id: string): Promise<IAccommodationListing | null> {
    return AccommodationListing.findById(id)
      .populate('nearestCollegeId', 'name campus address')
      .populate('cityId', 'name state')
      .exec();
  }

  async findByIds(ids: string[]): Promise<IAccommodationListing[]> {
    const objectIds = ids.map((id) => new Types.ObjectId(id));
    return AccommodationListing.find({
      _id: { $in: objectIds },
      isActive: true,
    })
      .populate('nearestCollegeId', 'name campus address')
      .populate('cityId', 'name state')
      .exec();
  }

  async create(
    ownerId: string,
    data: CreateAccommodationInput
  ): Promise<IAccommodationListing> {
    const listing = new AccommodationListing({
      ownerId: new Types.ObjectId(ownerId),
      title: data.title.trim(),
      description: data.description.trim(),
      type: data.type,
      targetGender: data.targetGender,
      cityId: new Types.ObjectId(data.cityId),
      nearestCollegeId: data.nearestCollegeId
        ? new Types.ObjectId(data.nearestCollegeId)
        : undefined,
      address: data.address.trim(),
      locality: data.locality.trim(),
      location: data.location,
      pricing: data.pricing,
      amenities: data.amenities || [],
      images: data.images || [],
      availableFrom: data.availableFrom ? new Date(data.availableFrom) : undefined,
      isVerified: false,
      isActive: true,
    });

    return listing.save();
  }

  async update(
    id: string,
    data: UpdateAccommodationInput
  ): Promise<IAccommodationListing | null> {
    const updatePayload: Record<string, unknown> = {};

    if (data.title !== undefined) updatePayload['title'] = data.title.trim();
    if (data.description !== undefined) updatePayload['description'] = data.description.trim();
    if (data.type !== undefined) updatePayload['type'] = data.type;
    if (data.targetGender !== undefined) updatePayload['targetGender'] = data.targetGender;
    if (data.cityId !== undefined) updatePayload['cityId'] = new Types.ObjectId(data.cityId);
    if (data.nearestCollegeId !== undefined) {
      updatePayload['nearestCollegeId'] = data.nearestCollegeId
        ? new Types.ObjectId(data.nearestCollegeId)
        : undefined;
    }
    if (data.address !== undefined) updatePayload['address'] = data.address.trim();
    if (data.locality !== undefined) updatePayload['locality'] = data.locality.trim();
    if (data.location !== undefined) updatePayload['location'] = data.location;
    if (data.pricing !== undefined) updatePayload['pricing'] = data.pricing;
    if (data.amenities !== undefined) updatePayload['amenities'] = data.amenities;
    if (data.images !== undefined) updatePayload['images'] = data.images;
    if (data.availableFrom !== undefined) {
      updatePayload['availableFrom'] = data.availableFrom ? new Date(data.availableFrom) : undefined;
    }

    return AccommodationListing.findByIdAndUpdate(
      id,
      { $set: updatePayload },
      { new: true, runValidators: true }
    ).exec();
  }

  async delete(id: string): Promise<IAccommodationListing | null> {
    return AccommodationListing.findByIdAndUpdate(
      id,
      { $set: { isActive: false } },
      { new: true }
    ).exec();
  }

  async setVerificationStatus(
    id: string,
    isVerified: boolean
  ): Promise<IAccommodationListing | null> {
    return AccommodationListing.findByIdAndUpdate(
      id,
      {
        $set: {
          isVerified,
          verifiedAt: isVerified ? new Date() : undefined,
        },
      },
      { new: true }
    ).exec();
  }

  toDTO(listing: IAccommodationListing): AccommodationListingDTO {
    return {
      id: listing._id.toString(),
      ownerId: listing.ownerId.toString(),
      title: listing.title,
      description: listing.description,
      type: listing.type,
      targetGender: listing.targetGender,
      cityId: listing.cityId.toString(),
      nearestCollegeId: listing.nearestCollegeId?.toString(),
      address: listing.address,
      locality: listing.locality,
      location: listing.location,
      pricing: listing.pricing,
      amenities: listing.amenities,
      images: listing.images,
      isVerified: listing.isVerified,
      verifiedAt: listing.verifiedAt?.toISOString(),
      averageRating: listing.averageRating,
      reviewCount: listing.reviewCount,
      availableFrom: listing.availableFrom?.toISOString(),
      isActive: listing.isActive,
      createdAt: listing.createdAt.toISOString(),
      updatedAt: listing.updatedAt.toISOString(),
    };
  }
}

export const accommodationRepository = new AccommodationRepository();

