export interface GeoPoint {
  type: 'Point';
  coordinates: [number, number]; // [longitude, latitude]
}

export interface CityDTO {
  id: string;
  name: string;
  state: string;
  location: GeoPoint;
  popularLocalities: string[];
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CollegeDTO {
  id: string;
  name: string;
  cityId: string;
  campus?: string;
  location: GeoPoint;
  address: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

