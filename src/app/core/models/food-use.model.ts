import { StorageLocation } from './enums';
import { FoodItem } from './food-item.model';

/** Amount of one food that a recipe uses; null when its unit cannot be converted. */
export interface ConsumptionLine {
  food: FoodItem;
  quantity: number | null;
  /** Its review date has already passed. */
  reviewFirst: boolean;
}

export interface FoodUse {
  foodId: string;
  quantity: number;
}

/** What is needed to undo a food use. */
export interface FoodUseRecord extends FoodUse {
  /** Only when the food ran out and left the inventory. */
  removed?: FoodItem;
}

/** A recipe the user marked as prepared. */
export interface PreparedRecipe {
  id: string;
  recipeId: string;
  preparedAt: string;
  /** Kept only for the latest one, the only one that can be undone. */
  uses: readonly FoodUseRecord[];
  /** Food created with the part that was kept. */
  leftoverId?: string;
}

/** Part of a prepared recipe that goes to the inventory of prepared meals. */
export interface Leftover {
  portions: number;
  location: StorageLocation;
}

/** What the user confirms when a recipe is marked as prepared. */
export interface Preparation {
  uses: FoodUse[];
  leftover?: Leftover;
}
