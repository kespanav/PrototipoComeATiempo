import { FoodUnit } from './enums';
import { FoodItem } from './food-item.model';
import { HealthConditionId } from './health-condition.model';
import { Product, ProductId } from './product.model';

export interface RecipeIngredient {
  product: ProductId;
  /** Text of the recipe: "½ taza". */
  amount: string;
  /** The same amount in inventory units, to take it out when the recipe is prepared. */
  use: readonly [quantity: number, unit: FoodUnit];
}

export interface Recipe {
  id: string;
  title: string;
  emoji: string;
  minutes: number;
  servings: number;
  summary: string;
  ingredients: readonly RecipeIngredient[];
  /** Water, spices, oil…: listed but never reported as missing. */
  basics: readonly string[];
  steps: readonly string[];
  tip?: string;
  /** Conditions whose general guidance this recipe takes into account. */
  conditions: readonly HealthConditionId[];
}

/** `review-first`: it is at home, but its review date has already passed. */
export type IngredientState = 'available' | 'review-first' | 'missing';

export interface IngredientMatch {
  product: Product;
  amount: string;
  state: IngredientState;
  food?: FoodItem;
  /** Its review date is close, so it should be used first. */
  useSoon: boolean;
  shortage?: { quantity: number; unit: FoodUnit };
  quantityUnknown?: boolean;
}

/** A recipe compared with the household inventory. */
export interface RecipeMatch {
  recipe: Recipe;
  ingredients: readonly IngredientMatch[];
  useSoon: readonly FoodItem[];
  missing: readonly IngredientMatch[];
}
