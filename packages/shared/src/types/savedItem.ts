export enum SavedItemType {
  ACCOMMODATION = 'accommodation',
  SERVICE = 'service',
}

export interface SavedItemDTO {
  id: string;
  userId: string;
  itemType: SavedItemType;
  itemId: string;
  itemDetails?: Record<string, unknown>;
  createdAt: string;
}

