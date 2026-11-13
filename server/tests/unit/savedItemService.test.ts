import { describe, it, expect, vi, beforeEach } from 'vitest';
import { SavedItemService } from '../../src/services/savedItemService.js';
import { SavedItemRepository } from '../../src/repositories/savedItemRepository.js';
import { AccommodationListing } from '../../src/models/AccommodationListing.js';
import { AppError } from '../../src/utils/errors.js';
import { SavedItemType } from '@urbanmate/shared';

describe('SavedItemService', () => {
  let repo: SavedItemRepository;
  let service: SavedItemService;

  const mockUserId = '507f1f77bcf86cd799439011';
  const mockListingId = '507f1f77bcf86cd799439033';

  beforeEach(() => {
    repo = {
      findByUserId: vi.fn(),
      save: vi.fn(),
      remove: vi.fn(),
      isSaved: vi.fn(),
    } as unknown as SavedItemRepository;

    service = new SavedItemService(repo);
  });

  describe('saveItem', () => {
    it('should throw notFound if referenced accommodation does not exist', async () => {
      vi.spyOn(AccommodationListing, 'exists').mockResolvedValueOnce(null as any);

      await expect(
        service.saveItem(mockUserId, SavedItemType.ACCOMMODATION, mockListingId)
      ).rejects.toThrow(AppError);
    });

    it('should save bookmark when referenced item exists', async () => {
      vi.spyOn(AccommodationListing, 'exists').mockResolvedValueOnce({
        _id: mockListingId,
      } as any);
      vi.mocked(repo.save).mockResolvedValueOnce({} as any);

      const result = await service.saveItem(
        mockUserId,
        SavedItemType.ACCOMMODATION,
        mockListingId
      );

      expect(result.saved).toBe(true);
      expect(repo.save).toHaveBeenCalledWith(
        mockUserId,
        SavedItemType.ACCOMMODATION,
        mockListingId
      );
    });
  });

  describe('removeItem', () => {
    it('should throw notFound if item was not bookmarked', async () => {
      vi.mocked(repo.remove).mockResolvedValueOnce(false);

      await expect(
        service.removeItem(mockUserId, SavedItemType.ACCOMMODATION, mockListingId)
      ).rejects.toThrow(AppError);
    });

    it('should successfully remove bookmarked item', async () => {
      vi.mocked(repo.remove).mockResolvedValueOnce(true);

      const result = await service.removeItem(
        mockUserId,
        SavedItemType.ACCOMMODATION,
        mockListingId
      );

      expect(result.saved).toBe(false);
    });
  });
});

