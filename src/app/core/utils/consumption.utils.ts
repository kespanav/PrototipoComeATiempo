import { PRODUCT_BY_ID } from '@core/data/products';
import { ConsumptionLine, FoodItem, FoodUnit, Product, Recipe, RecipeIngredient } from '@core/models';
import { foodsFor, isOverdue } from './recipe-match.utils';

/** Less than this is what is left after rounding: the food ran out. */
const MIN_QUANTITY = 0.01;

const BASE_UNIT: Partial<Record<FoodUnit, [FoodUnit, number]>> = { kg: ['g', 1000], l: ['ml', 1000] };

const toBase = (quantity: number, unit: FoodUnit): [FoodUnit, number] => {
  const base = BASE_UNIT[unit];
  return base ? [base[0], quantity * base[1]] : [unit, quantity];
};

export const roundQuantity = (value: number): number => Math.round(value * 100) / 100;

/** What remains after using an amount; 0 when the food ran out. */
export function remainingAfter(quantity: number, used: number): number {
  const rest = roundQuantity(quantity - used);
  return rest < MIN_QUANTITY ? 0 : rest;
}

/** Converts between units of a product ("75 g" of strawberries → paquetes); null when unknown. */
export function convertQuantity(quantity: number, from: FoodUnit, to: FoodUnit, product: Product): number | null {
  const [fromUnit, amount] = toBase(quantity, from);
  const [toUnit, toFactor] = toBase(1, to);
  if (fromUnit === toUnit) return amount / toFactor;
  const equal = Object.fromEntries([
    ...Object.entries(product.same ?? {}).map(([unit, value]) => toBase(value, unit as FoodUnit)),
    toBase(product.quantity, product.unit),
  ]) as Partial<Record<FoodUnit, number>>;
  const source = equal[fromUnit];
  const target = equal[toUnit];
  return source && target ? ((amount / source) * target) / toFactor : null;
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
