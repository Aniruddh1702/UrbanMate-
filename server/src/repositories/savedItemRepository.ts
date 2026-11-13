import { Types } from 'mongoose';
import { SavedItem, ISavedItem } from '../models/SavedItem.js';
import { SavedItemDTO, SavedItemType } from '@urbanmate/shared';
import { AccommodationListing } from '../models/AccommodationListing.js';
import { ServiceListing } from '../models/ServiceListing.js';

export class SavedItemRepository {
  async findByUserId(userId: string): Promise<SavedItemDTO[]> {
    const items = await SavedItem.find({
      userId: new Types.ObjectId(userId),
    })
      .sort({ createdAt: -1 })
      .exec();

    // Enrich with item details
    const dtos: SavedItemDTO[] = [];

    for (const item of items) {
      let details: Record<string, unknown> | undefined;

      if (item.itemType === SavedItemType.ACCOMMODATION) {
        const acc = await AccommodationListing.findById(item.itemId)
          .select('title type locality pricing images isVerified averageRating')
          .exec();
        if (acc) details = acc.toObject() as unknown as Record<string, unknown>;
      } else if (item.itemType === SavedItemType.SERVICE) {
        const svc = await ServiceListing.findById(item.itemId)
          .select('name category startingPrice deliveryAvailable location isVerified')
          .exec();
        if (svc) details = svc.toObject() as unknown as Record<string, unknown>;
      }

      dtos.push({
        id: item._id.toString(),
        userId: item.userId.toString(),
        itemType: item.itemType,
        itemId: item.itemId.toString(),
        itemDetails: details,
        createdAt: item.createdAt.toISOString(),
      });
    }

    return dtos;
  }

  async save(
    userId: string,
    itemType: SavedItemType,
    itemId: string
  ): Promise<ISavedItem> {
    return SavedItem.findOneAndUpdate(
      {
        userId: new Types.ObjectId(userId),
        itemType,
        itemId: new Types.ObjectId(itemId),
      },
      {
        $setOnInsert: {
          userId: new Types.ObjectId(userId),
          itemType,
          itemId: new Types.ObjectId(itemId),
        },
      },
      { upsert: true, new: true }
    ).exec() as Promise<ISavedItem>;
  }

  async remove(
    userId: string,
    itemType: SavedItemType,
    itemId: string
  ): Promise<boolean> {
    const result = await SavedItem.findOneAndDelete({
      userId: new Types.ObjectId(userId),
      itemType,
      itemId: new Types.ObjectId(itemId),
    }).exec();

    return result !== null;
  }

  async isSaved(
    userId: string,
    itemType: SavedItemType,
    itemId: string
  ): Promise<boolean> {
    const count = await SavedItem.countDocuments({
      userId: new Types.ObjectId(userId),
      itemType,
      itemId: new Types.ObjectId(itemId),
    }).exec();

    return count > 0;
  }
}

export const savedItemRepository = new SavedItemRepository();
