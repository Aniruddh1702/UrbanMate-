import { GeoPoint } from './location.js';

export enum ServiceCategory {
  TIFFIN_MEALS = 'tiffin_meals',
  LAUNDRY = 'laundry',
  WATER_CAN = 'water_can',
  ROOM_CLEANING = 'room_cleaning',
  BROADBAND = 'broadband',
  STATIONERY_PRINTING = 'stationery_printing',
  PHARMACY = 'pharmacy',
}

export interface ServiceListingDTO {
  id: string;
  providerId: string;
  name: string;
  description: string;
  category: ServiceCategory;
  cityId: string;
  location: GeoPoint;
  address: string;
  contactNumber: string;
  startingPrice: number;
  deliveryAvailable: boolean;
  hygieneRating?: number;
  isVerified: boolean;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

