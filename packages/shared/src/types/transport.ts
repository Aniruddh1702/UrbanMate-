export enum TransitMode {
  METRO = 'metro',
  BUS = 'bus',
  E_RICKSHAW = 'e_rickshaw',
  AUTO = 'auto',
  WALKING = 'walking',
  CYCLE = 'cycle',
}

export interface TransportRouteDetails {
  metroLine?: string;
  nearestStation?: string;
  busRouteNumbers?: string[];
  estimatedMinutes: number;
  approximateFareInr: number;
  lastMileGuidance: string;
  nightTravelSafetyRating: number; // 1 to 5
  safetyTips: string[];
}

export interface TransportRouteDTO {
  id: string;
  cityId: string;
  collegeId: string;
  originLocality: string;
  destinationCampus: string;
  transitModes: TransitMode[];
  routeDetails: TransportRouteDetails;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

