import { Types, FilterQuery } from 'mongoose';
import { TransportRoute, ITransportRoute } from '../models/TransportRoute.js';
import {
  CreateTransportRouteInput,
  TransportRouteDTO,
} from '@urbanmate/shared';

export class TransportRepository {
  async find(
    collegeId: string,
    originLocality?: string
  ): Promise<ITransportRoute[]> {
    const query: FilterQuery<ITransportRoute> = {
      collegeId: new Types.ObjectId(collegeId),
      isActive: true,
    };

    if (originLocality) {
      query.originLocality = new RegExp(`^${originLocality.trim()}$`, 'i');
    }

    return TransportRoute.find(query).sort({ 'routeDetails.estimatedMinutes': 1 }).exec();
  }

  async create(data: CreateTransportRouteInput): Promise<ITransportRoute> {
    const route = new TransportRoute({
      cityId: new Types.ObjectId(data.cityId),
      collegeId: new Types.ObjectId(data.collegeId),
      originLocality: data.originLocality.trim(),
      destinationCampus: data.destinationCampus.trim(),
      transitModes: data.transitModes,
      routeDetails: data.routeDetails,
      isActive: data.isActive ?? true,
    });
    return route.save();
  }

  toDTO(route: ITransportRoute): TransportRouteDTO {
    return {
      id: route._id.toString(),
      cityId: route.cityId.toString(),
      collegeId: route.collegeId.toString(),
      originLocality: route.originLocality,
      destinationCampus: route.destinationCampus,
      transitModes: route.transitModes,
      routeDetails: route.routeDetails,
      isActive: route.isActive,
      createdAt: route.createdAt.toISOString(),
      updatedAt: route.updatedAt.toISOString(),
    };
  }
}

export const transportRepository = new TransportRepository();

