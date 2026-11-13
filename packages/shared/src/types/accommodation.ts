import { GeoPoint } from './location.js';

export enum AccommodationType {
  PG = 'pg',
  HOSTEL = 'hostel',
  SHARED_FLAT = 'shared_flat',
  PRIVATE_ROOM = 'private_room',
}

export enum TargetGender {
  BOYS = 'boys',
  GIRLS = 'girls',
  CO_ED = 'co_ed',
}

export enum Amenity {
  WIFI = 'wifi',
  AC = 'ac',
  FOOD_INCLUDED = 'food_included',
  ATTACHED_WASHROOM = 'attached_washroom',
  POWER_BACKUP = 'power_backup',
  CCTV = 'cctv',
  LAUNDRY = 'laundry',
  BIOMETRIC = 'biometric',
  NO_CURFEW = 'no_curfew',
  ROOM_CLEANING = 'room_cleaning',
  WATER_PURIFIER = 'water_purifier',
}

export interface AccommodationPricing {
  singleOccupancyPrice?: number;
  doubleOccupancyPrice?: number;
  tripleOccupancyPrice?: number;
  securityDeposit: number;
  noticePeriodDays: number;
  electricityChargesExtra: boolean;
}

export interface AccommodationImage {
  url: string;
  isVerified: boolean;
  caption?: string;
}

export interface AccommodationListingDTO {
  id: string;
  ownerId: string;
  title: string;
  description: string;
  type: AccommodationType;
  targetGender: TargetGender;
  cityId: string;
  nearestCollegeId?: string;
  address: string;
  locality: string;
  location: GeoPoint;
  pricing: AccommodationPricing;
  amenities: Amenity[];
  images: AccommodationImage[];
  isVerified: boolean;
  verifiedAt?: string;
  averageRating: number;
  reviewCount: number;
  availableFrom?: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

