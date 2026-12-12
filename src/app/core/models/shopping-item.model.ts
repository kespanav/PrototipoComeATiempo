export interface ShoppingItem {
  id: string;
  name: string;
  quantity?: string;
  bought: boolean;
  /** Food created in the inventory when it was marked as bought. */
  foodId?: string;
  createdAt: string;
}

/** Shopping item compared with the inventory. */
export interface ShoppingItemView extends ShoppingItem {
  alreadyInInventory: boolean;
  /** The bought item is still in the inventory. */
  movedToInventory: boolean;
}
