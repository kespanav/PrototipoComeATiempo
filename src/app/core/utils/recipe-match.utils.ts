import { PRODUCT_BY_ID } from '@core/data/products';
import { FoodItem, HealthConditionId, IngredientMatch, Product, Recipe, RecipeIngredient, RecipeMatch } from '@core/models';
import { calendarDayDiff } from './date.utils';
import { foodIsProduct } from './product.utils';
import { stockInUnit } from './recipe-stock.utils';

/** Foods to review within this many days are suggested first in recipes. */
export const USE_SOON_DAYS = 5;

export const isOverdue = (food: FoodItem, now: Date): boolean => new Date(food.reviewDate).getTime() < now.getTime();

/** Its review date has not passed yet, but it is close. */
export function shouldUseSoon(food: FoodItem, now: Date): boolean {
  return !isOverdue(food, now) && calendarDayDiff(new Date(food.reviewDate), now) <= USE_SOON_DAYS;
}

/** Foods that can be used as the product, closest review first. Overdue ones only when there is nothing else. */
export function foodsFor(product: Product, foods: readonly FoodItem[], now: Date): FoodItem[] {
  const atHome = foods.filter((food) => food.quantity > 0 && foodIsProduct(food, product)).sort((a, b) => a.reviewDate.localeCompare(b.reviewDate));
  const current = atHome.filter((food) => !isOverdue(food, now));
  return current.length > 0 ? current : atHome;
}

function matchIngredient(ingredient: RecipeIngredient, foods: readonly FoodItem[], now: Date): IngredientMatch {
  const product = PRODUCT_BY_ID[ingredient.product];
  const candidates = foodsFor(product, foods, now);
  const food = candidates.at(0);
  const [needed, unit] = ingredient.use;
  const { total, unknown } = stockInUnit(candidates, product, unit);
  const deficit = Math.max(0, needed - total);
  const quantityUnknown = unknown && deficit > 0.001;
  const shortage = !quantityUnknown && deficit > 0.001
    ? { quantity: unit === 'unidades' && Number.isInteger(needed) ? Math.ceil(deficit - 0.001) : Math.ceil((deficit - 0.000001) * 100) / 100, unit }
    : undefined;
  const state = !food ? 'missing' : isOverdue(food, now) ? 'review-first' : shortage ? 'missing' : 'available';
  return { product, amount: ingredient.amount, state, food, shortage, quantityUnknown,
    useSoon: food ? shouldUseSoon(food, now) : false };
}

export function matchRecipe(recipe: Recipe, foods: readonly FoodItem[], now: Date): RecipeMatch {
  const ingredients = recipe.ingredients.map((ingredient) => matchIngredient(ingredient, foods, now));
  return {
    recipe,
    ingredients,
    useSoon: ingredients.flatMap((i) => (i.useSoon && i.food ? [i.food] : [])),
    missing: ingredients.filter((i) => i.state === 'missing' || !!i.shortage),
  };
}

/** With several conditions, only recipes that take all of them into account. */
export function suitsConditions(recipe: Recipe, conditions: readonly HealthConditionId[]): boolean {
  return conditions.every((condition) => recipe.conditions.includes(condition));
}

const reviewFirstCount = (match: RecipeMatch): number => match.ingredients.filter((i) => i.state === 'review-first').length;

/** First what uses foods with a close review date, then what needs fewer purchases. */
export function bySuggestion(a: RecipeMatch, b: RecipeMatch): number {
  return (
    Number(b.useSoon.length > 0) - Number(a.useSoon.length > 0) ||
    a.missing.length - b.missing.length ||
    reviewFirstCount(a) - reviewFirstCount(b) ||
    b.useSoon.length - a.useSoon.length
  );
}
