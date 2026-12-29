import { PRODUCT_BY_ID } from '@core/data/products';
import { ConsumptionLine, FoodItem, Recipe, RecipeIngredient } from '@core/models';
import { foodsFor, isOverdue } from './recipe-match.utils';
import { convertQuantity } from './unit-conversion.utils';
export { convertQuantity } from './unit-conversion.utils';

/** Less than this is what is left after rounding: the food ran out. */
const MIN_QUANTITY = 0.01;

export const roundQuantity = (value: number): number => Math.round(value * 100) / 100;

/** What remains after using an amount; 0 when the food ran out. */
export function remainingAfter(quantity: number, used: number): number {
  const rest = roundQuantity(quantity - used);
  return rest < MIN_QUANTITY ? 0 : rest;
}

/** Takes the ingredient from the food to review first and, if it is not enough, from the next one. */
function planIngredient(ingredient: RecipeIngredient, foods: readonly FoodItem[], now: Date): ConsumptionLine[] {
  const product = PRODUCT_BY_ID[ingredient.product];
  const [needed, unit] = ingredient.use;
  const lines: ConsumptionLine[] = [];
  /** Part of the ingredient still to be covered, from 1 to 0. */
  let pending = 1;
  for (const food of foodsFor(product, foods, now)) {
    if (pending < 0.001) break;
    const whole = convertQuantity(needed, unit, food.unit, product);
    const reviewFirst = isOverdue(food, now);
    if (whole === null) {
      lines.push({ food, quantity: null, reviewFirst });
      break;
    }
    const taken = Math.min(whole * pending, food.quantity);
    pending -= taken / whole;
    lines.push({ food, quantity: Math.min(roundQuantity(taken), food.quantity), reviewFirst });
  }
  return lines;
}

/** Suggested amounts to take out of the inventory when a recipe is prepared. */
export function planConsumption(recipe: Recipe, foods: readonly FoodItem[], now: Date): ConsumptionLine[] {
  return recipe.ingredients.flatMap((ingredient) => planIngredient(ingredient, foods, now));
}
