export interface ShoppingItem {
  id: string;
  name: string;
  quantity?: string;
  bought: boolean;
  createdAt: string;
}

/** Shopping item with the computed flag "already at home". */
export interface ShoppingItemView extends ShoppingItem {
  alreadyInInventory: boolean;
}
