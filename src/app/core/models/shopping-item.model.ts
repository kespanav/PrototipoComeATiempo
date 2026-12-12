export interface ShoppingItem {
  id: string;
  name: string;
  quantity?: string;
  bought: boolean;
  /** Food created in the inventory when it was marked as bought. */
  foodId?: string;
  createdAt: string;
}

/** Product to add to the list, typed or read from a photo. */
export interface ShoppingDraft {
  name: string;
  quantity: string;
}

/** Shopping item compared with the inventory. */
export interface ShoppingItemView extends ShoppingItem {
  alreadyInInventory: boolean;
  /** The bought item is still in the inventory. */
  movedToInventory: boolean;
}
