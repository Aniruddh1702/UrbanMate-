import mongoose from 'mongoose';
import {
  AccommodationFilterQuery,
  AccommodationListingDTO,
  CreateAccommodationInput,
  UpdateAccommodationInput,
  AccommodationType,
  TargetGender,
  Amenity,
} from '@urbanmate/shared';
import {
  accommodationRepository,
  AccommodationRepository,
  PaginatedResult,
} from '../repositories/accommodationRepository.js';
import { City } from '../models/City.js';
import { College } from '../models/College.js';
import { AppError } from '../utils/errors.js';

const IN_MEMORY_ACCOMMODATIONS: AccommodationListingDTO[] = [
  {
    id: 'acc_1',
    ownerId: 'own_1',
    title: 'The Lumina Pavilion — Boutique Co-Living',
    description: 'Ultra-modern scholar residence directly opposite Christ Gate 2. Features soundproof private study pods, 300 Mbps fiber WiFi, biometric corridor security, and 3-time chef-prepared buffet meals.',
    type: AccommodationType.PG,
    targetGender: TargetGender.CO_ED,
    cityId: 'bengaluru',
    address: '42, 5th Cross, SG Palya Main Road',
    locality: 'SG Palya (Opp Gate 2), Bengaluru',
    location: { type: 'Point', coordinates: [77.6062, 12.9345] },
    pricing: {
      singleOccupancyPrice: 16500,
      doubleOccupancyPrice: 11000,
      tripleOccupancyPrice: 8500,
      securityDeposit: 15000,
      noticePeriodDays: 30,
      electricityChargesExtra: false,
    },
    amenities: [
      Amenity.WIFI,
      Amenity.AC,
      Amenity.FOOD_INCLUDED,
      Amenity.ATTACHED_WASHROOM,
      Amenity.BIOMETRIC,
      Amenity.LAUNDRY,
      Amenity.POWER_BACKUP,
    ],
    images: [
      { url: 'https://images.unsplash.com/photo-1555854877-bab0e564b8d5?auto=format&fit=crop&w=800&q=80', isVerified: true },
      { url: 'https://images.unsplash.com/photo-1595526114035-0d45ed16cfbf?auto=format&fit=crop&w=800&q=80', isVerified: true },
    ],
    isVerified: true,
    averageRating: 4.9,
    reviewCount: 48,
    isActive: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'acc_2',
    ownerId: 'own_2',
    title: 'Aura Lofts & Atelier — Designer Scholar Suites',
    description: 'Executive student suites with attached private balconies, ergonomic Herman Miller study desks, 100 Mbps fiber LAN, power backup, and hygienic home-style North/South food.',
    type: AccommodationType.PG,
    targetGender: TargetGender.BOYS,
    cityId: 'bengaluru',
    address: '18, 1st Main, Tavarekere, Koramangala 1st Block',
    locality: 'Tavarekere Hub, Bengaluru',
    location: { type: 'Point', coordinates: [77.6145, 12.9288] },
    pricing: {
      singleOccupancyPrice: 14500,
      doubleOccupancyPrice: 9800,
      tripleOccupancyPrice: 7800,
      securityDeposit: 12000,
      noticePeriodDays: 30,
      electricityChargesExtra: false,
    },
    amenities: [
      Amenity.WIFI,
      Amenity.AC,
      Amenity.FOOD_INCLUDED,
      Amenity.ATTACHED_WASHROOM,
      Amenity.CCTV,
      Amenity.POWER_BACKUP,
    ],
    images: [
      { url: 'https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?auto=format&fit=crop&w=800&q=80', isVerified: true },
    ],
    isVerified: true,
    averageRating: 4.8,
    reviewCount: 36,
    isActive: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'acc_3',
    ownerId: 'own_3',
    title: 'The Cambridge Guild Manor — Girls Luxury Sanctuary',
    description: 'Exclusive, highly secure residence for female scholars. 24/7 female warden on premise, biometric gate curfew, rooftop stargazing and reading deck, and pure organic kitchen mess.',
    type: AccommodationType.HOSTEL,
    targetGender: TargetGender.GIRLS,
    cityId: 'bengaluru',
    address: 'Opposite Christ Back Gate, SG Palya',
    locality: 'SG Palya (Near Gate 1), Bengaluru',
    location: { type: 'Point', coordinates: [77.6055, 12.9351] },
    pricing: {
      singleOccupancyPrice: 15500,
      doubleOccupancyPrice: 10500,
      tripleOccupancyPrice: 8200,
      securityDeposit: 15000,
      noticePeriodDays: 30,
      electricityChargesExtra: false,
    },
    amenities: [
      Amenity.WIFI,
      Amenity.FOOD_INCLUDED,
      Amenity.ATTACHED_WASHROOM,
      Amenity.BIOMETRIC,
      Amenity.CCTV,
      Amenity.ROOM_CLEANING,
    ],
    images: [
      { url: 'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?auto=format&fit=crop&w=800&q=80', isVerified: true },
    ],
    isVerified: true,
    averageRating: 4.9,
    reviewCount: 52,
    isActive: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'acc_4',
    ownerId: 'own_4',
    title: 'Vanguard Scholastic House — Men’s Executive Manor',
    description: 'Tech-enabled boys residency in Koramangala 1st Block. Gigabit LAN ports in each cubicle, in-house gym access, power backup, and complimentary laundry valet.',
    type: AccommodationType.PG,
    targetGender: TargetGender.BOYS,
    cityId: 'bengaluru',
    address: '88, 7th Cross, Koramangala 1st Block',
    locality: 'Koramangala 1st Block, Bengaluru',
    location: { type: 'Point', coordinates: [77.6245, 12.9352] },
    pricing: {
      singleOccupancyPrice: 15000,
      doubleOccupancyPrice: 10200,
      tripleOccupancyPrice: 8000,
      securityDeposit: 14000,
      noticePeriodDays: 30,
      electricityChargesExtra: false,
    },
    amenities: [
      Amenity.WIFI,
      Amenity.AC,
      Amenity.FOOD_INCLUDED,
      Amenity.POWER_BACKUP,
      Amenity.LAUNDRY,
    ],
    images: [
      { url: 'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=800&q=80', isVerified: true },
    ],
    isVerified: true,
    averageRating: 4.7,
    reviewCount: 29,
    isActive: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'acc_5',
    ownerId: 'own_5',
    title: 'Solstice Studio Suites — Dual Academic Studios',
    description: 'Modern studio apartments with integrated kitchenettes, private attached balconies, ergonomic study corners, and high-speed fiber for senior scholars.',
    type: AccommodationType.SHARED_FLAT,
    targetGender: TargetGender.CO_ED,
    cityId: 'bengaluru',
    address: '12, Bhavani Nagar Main Road',
    locality: 'SG Palya / Bhavani Nagar',
    location: { type: 'Point', coordinates: [77.6085, 12.9341] },
    pricing: {
      singleOccupancyPrice: 18000,
      doubleOccupancyPrice: 12000,
      tripleOccupancyPrice: 9000,
      securityDeposit: 20000,
      noticePeriodDays: 30,
      electricityChargesExtra: false,
    },
    amenities: [
      Amenity.WIFI,
      Amenity.AC,
      Amenity.ATTACHED_WASHROOM,
      Amenity.POWER_BACKUP,
    ],
    images: [
      { url: 'https://images.unsplash.com/photo-1540518614846-7ede433c4ef3?auto=format&fit=crop&w=800&q=80', isVerified: true },
    ],
    isVerified: true,
    averageRating: 4.8,
    reviewCount: 31,
    isActive: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'acc_6',
    ownerId: 'own_6',
    title: 'The Ivy Haven Quarters — Academic Scholar Co-Living',
    description: 'Calm academic living with a silent library annex, tutor rooms, organic daily tiffins, and doorstep transit feeder to Dairy Circle metro.',
    type: AccommodationType.PG,
    targetGender: TargetGender.CO_ED,
    cityId: 'bengaluru',
    address: '22, 3rd Cross, SG Palya',
    locality: 'SG Palya, Bengaluru',
    location: { type: 'Point', coordinates: [77.6075, 12.9348] },
    pricing: {
      singleOccupancyPrice: 16000,
      doubleOccupancyPrice: 10800,
      tripleOccupancyPrice: 8400,
      securityDeposit: 15000,
      noticePeriodDays: 30,
      electricityChargesExtra: false,
    },
    amenities: [
      Amenity.WIFI,
      Amenity.FOOD_INCLUDED,
      Amenity.ATTACHED_WASHROOM,
      Amenity.BIOMETRIC,
    ],
    images: [
      { url: 'https://images.unsplash.com/photo-1595526114035-0d45ed16cfbf?auto=format&fit=crop&w=800&q=80', isVerified: true },
    ],
    isVerified: true,
    averageRating: 4.9,
    reviewCount: 42,
    isActive: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'acc_7',
    ownerId: 'own_7',
    title: 'Greenfield Budget Scholar Stays',
    description: 'Affordable, clean student rooms within 4 minutes walking distance from Christ Gate 1. Includes nutritious daily meals and clean drinking water.',
    type: AccommodationType.PG,
    targetGender: TargetGender.BOYS,
    cityId: 'bengaluru',
    address: '5, 2nd Cross, Bhavani Nagar',
    locality: 'Bhavani Nagar (Near Gate 1)',
    location: { type: 'Point', coordinates: [77.6070, 12.9338] },
    pricing: {
      singleOccupancyPrice: 9000,
      doubleOccupancyPrice: 6800,
      tripleOccupancyPrice: 5500,
      securityDeposit: 10000,
      noticePeriodDays: 30,
      electricityChargesExtra: false,
    },
    amenities: [
      Amenity.WIFI,
      Amenity.FOOD_INCLUDED,
      Amenity.CCTV,
      Amenity.WATER_PURIFIER,
    ],
    images: [
      { url: 'https://images.unsplash.com/photo-1555854877-bab0e564b8d5?auto=format&fit=crop&w=800&q=80', isVerified: true },
    ],
    isVerified: true,
    averageRating: 4.6,
    reviewCount: 22,
    isActive: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'acc_8',
    ownerId: 'own_8',
    title: 'Serene Heights Executive Residences',
    description: 'High-end air-conditioned suites in Koramangala 4th Block featuring private workspaces, daily room cleaning, high-speed fiber, and biometric safety.',
    type: AccommodationType.HOSTEL,
    targetGender: TargetGender.GIRLS,
    cityId: 'bengaluru',
    address: '77, 80 Feet Road, Koramangala 4th Block',
    locality: 'Koramangala 4th Block',
    location: { type: 'Point', coordinates: [77.6280, 12.9320] },
    pricing: {
      singleOccupancyPrice: 22000,
      doubleOccupancyPrice: 14000,
      tripleOccupancyPrice: undefined,
      securityDeposit: 25000,
      noticePeriodDays: 30,
      electricityChargesExtra: false,
    },
    amenities: [
      Amenity.WIFI,
      Amenity.AC,
      Amenity.ATTACHED_WASHROOM,
      Amenity.POWER_BACKUP,
      Amenity.LAUNDRY,
      Amenity.BIOMETRIC,
      Amenity.ROOM_CLEANING,
    ],
    images: [
      { url: 'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?auto=format&fit=crop&w=800&q=80', isVerified: true },
    ],
    isVerified: true,
    averageRating: 4.9,
    reviewCount: 38,
    isActive: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
];

export class AccommodationService {
  constructor(
    private readonly repo: AccommodationRepository = accommodationRepository
  ) {}

  async searchAccommodations(
    filters: AccommodationFilterQuery
  ): Promise<PaginatedResult<AccommodationListingDTO>> {
    if (mongoose.connection.readyState === 1) {
      try {
        const result = await this.repo.find(filters);
        return {
          data: result.data.map((l) => this.repo.toDTO(l)),
          meta: result.meta,
        };
      } catch (err) {
        // Fall back to in-memory below
      }
    }

    // Degraded / In-Memory fallback mode
    let data = [...IN_MEMORY_ACCOMMODATIONS];
      const filterAny = filters as any;

      if (filterAny.gender || filterAny.targetGender) {
        const g = filterAny.gender || filterAny.targetGender;
        data = data.filter((item) => item.targetGender === g);
      }

      if (filters.maxPrice) {
        data = data.filter((item) => {
          const startingPrice =
            item.pricing?.tripleOccupancyPrice ||
            item.pricing?.doubleOccupancyPrice ||
            item.pricing?.singleOccupancyPrice ||
            0;
          return startingPrice <= filters.maxPrice!;
        });
      }

      if (filters.amenities && filters.amenities.length > 0) {
        data = data.filter((item) =>
          filters.amenities!.some((a: any) => item.amenities.includes(a as Amenity))
        );
      }

      return {
        data,
        meta: {
          page: 1,
          limit: data.length,
          total: data.length,
          totalPages: 1,
        },
      };
  }

  async getAccommodationById(id: string): Promise<AccommodationListingDTO> {
    try {
      const listing = await this.repo.findById(id);
      if (!listing || !listing.isActive) {
        throw AppError.notFound('Accommodation listing not found');
      }
      return this.repo.toDTO(listing);
    } catch (err: any) {
      if (err instanceof AppError) throw err;
      const mem = IN_MEMORY_ACCOMMODATIONS.find((l) => l.id === id);
      if (!mem) throw AppError.notFound('Accommodation listing not found');
      return mem;
    }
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
    try {
      const listings = await this.repo.findByIds(ids);
      if (listings.length < 2) {
        throw AppError.badRequest(
          'At least 2 active properties are required for a side-by-side comparison'
        );
      }
      return listings.map((l) => this.repo.toDTO(l));
    } catch (err: any) {
      if (err instanceof AppError) throw err;
      const mem = IN_MEMORY_ACCOMMODATIONS.filter((l) => ids.includes(l.id));
      if (mem.length < 2) {
        throw AppError.badRequest(
          'At least 2 active properties are required for a side-by-side comparison'
        );
      }
      return mem;
    }
  }
}

export const accommodationService = new AccommodationService();
