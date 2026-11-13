import { City, ICity } from '../models/City.js';
import { CityDTO, CreateCityInput } from '@urbanmate/shared';

export class CityRepository {
  async findAll(activeOnly = true): Promise<ICity[]> {
    const filter = activeOnly ? { isActive: true } : {};
    return City.find(filter).sort({ name: 1 }).exec();
  }

  async findById(id: string): Promise<ICity | null> {
    return City.findById(id).exec();
  }

  async findByNameAndState(name: string, state: string): Promise<ICity | null> {
    return City.findOne({
      name: new RegExp(`^${name.trim()}$`, 'i'),
      state: new RegExp(`^${state.trim()}$`, 'i'),
    }).exec();
  }

  async create(data: CreateCityInput): Promise<ICity> {
    const city = new City({
      name: data.name.trim(),
      state: data.state.trim(),
      location: data.location,
      popularLocalities: data.popularLocalities || [],
      isActive: data.isActive ?? true,
    });
    return city.save();
  }

  toDTO(city: ICity): CityDTO {
    return {
      id: city._id.toString(),
      name: city.name,
      state: city.state,
      location: city.location,
      popularLocalities: city.popularLocalities,
      isActive: city.isActive,
      createdAt: city.createdAt.toISOString(),
      updatedAt: city.updatedAt.toISOString(),
    };
  }
}

export const cityRepository = new CityRepository();

