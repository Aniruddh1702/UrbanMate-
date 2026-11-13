import { SavedItemDTO, SavedItemType } from '@urbanmate/shared';
import {
  savedItemRepository,
  SavedItemRepository,
} from '../repositories/savedItemRepository.js';
import { AccommodationListing } from '../models/AccommodationListing.js';
import { ServiceListing } from '../models/ServiceListing.js';
import { AppError } from '../utils/errors.js';

export class SavedItemService {
  constructor(
    private readonly repo: SavedItemRepository = savedItemRepository
  ) {}

  async getSavedItems(userId: string): Promise<SavedItemDTO[]> {
    return this.repo.findByUserId(userId);
  }

  async saveItem(
    userId: string,
    itemType: SavedItemType,
    itemId: string
  ): Promise<{ message: string; saved: boolean }> {
    // Validate target item exists
    if (itemType === SavedItemType.ACCOMMODATION) {
      const exists = await AccommodationListing.exists({
        _id: itemId,
        isActive: true,
      });
      if (!exists) {
        throw AppError.notFound('Accommodation listing does not exist');
      }
    } else if (itemType === SavedItemType.SERVICE) {
      const exists = await ServiceListing.exists({
        _id: itemId,
        isActive: true,
      });
      if (!exists) {
        throw AppError.notFound('Local service listing does not exist');
      }
    }

    await this.repo.save(userId, itemType, itemId);
    return { message: 'Item saved to bookmarks successfully', saved: true };
  }

  async removeItem(
    userId: string,
    itemType: SavedItemType,
    itemId: string
  ): Promise<{ message: string; saved: boolean }> {
    const removed = await this.repo.remove(userId, itemType, itemId);
    if (!removed) {
      throw AppError.notFound('Saved item not found in bookmarks');
    }
    return { message: 'Item removed from bookmarks successfully', saved: false };
  }
}

export const savedItemService = new SavedItemService();

