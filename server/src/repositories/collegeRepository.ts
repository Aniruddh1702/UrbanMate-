import { Types } from 'mongoose';
import { College, ICollege } from '../models/College.js';
import { CollegeDTO, CreateCollegeInput } from '@urbanmate/shared';

export class CollegeRepository {
  async findAll(cityId?: string, activeOnly = true): Promise<ICollege[]> {
    const filter: Record<string, unknown> = {};
    if (activeOnly) {
      filter['isActive'] = true;
    }
    if (cityId) {
      filter['cityId'] = new Types.ObjectId(cityId);
    }
    return College.find(filter).sort({ name: 1 }).exec();
  }

  async findById(id: string): Promise<ICollege | null> {
    return College.findById(id).exec();
  }

  async findNearby(
    longitude: number,
    latitude: number,
    maxDistanceMeters = 20000
  ): Promise<ICollege[]> {
    return College.find({
      isActive: true,
      location: {
        $nearSphere: {
          $geometry: {
            type: 'Point',
            coordinates: [longitude, latitude],
          },
          $maxDistance: maxDistanceMeters,
        },
      },
    }).exec();
  }

  async create(data: CreateCollegeInput): Promise<ICollege> {
    const college = new College({
      name: data.name.trim(),
      cityId: new Types.ObjectId(data.cityId),
      campus: data.campus?.trim(),
      location: data.location,
      address: data.address.trim(),
      isActive: data.isActive ?? true,
    });
    return college.save();
  }

  toDTO(college: ICollege): CollegeDTO {
    return {
      id: college._id.toString(),
      name: college.name,
      cityId: college.cityId.toString(),
      campus: college.campus,
      location: college.location,
      address: college.address,
      isActive: college.isActive,
      createdAt: college.createdAt.toISOString(),
      updatedAt: college.updatedAt.toISOString(),
    };
  }
}

export const collegeRepository = new CollegeRepository();

