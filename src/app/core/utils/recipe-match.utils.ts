import { PRODUCT_BY_ID } from '@core/data/products';
import { FoodItem, HealthConditionId, IngredientMatch, Product, Recipe, RecipeIngredient, RecipeMatch } from '@core/models';
import { calendarDayDiff } from './date.utils';
import { foodIsProduct } from './product.utils';

/** Foods to review within this many days are suggested first in recipes. */
export const USE_SOON_DAYS = 5;

export const isOverdue = (food: FoodItem, now: Date): boolean => new Date(food.reviewDate).getTime() < now.getTime();

/** Its review date has not passed yet, but it is close. */
export function shouldUseSoon(food: FoodItem, now: Date): boolean {
  return !isOverdue(food, now) && calendarDayDiff(new Date(food.reviewDate), now) <= USE_SOON_DAYS;
}

/** Foods that can be used as the product, closest review first. Overdue ones only when there is nothing else. */
export function foodsFor(product: Product, foods: readonly FoodItem[], now: Date): FoodItem[] {
  const atHome = foods.filter((food) => foodIsProduct(food, product)).sort((a, b) => a.reviewDate.localeCompare(b.reviewDate));
  const current = atHome.filter((food) => !isOverdue(food, now));
  return current.length > 0 ? current : atHome;
}

function matchIngredient(ingredient: RecipeIngredient, foods: readonly FoodItem[], now: Date): IngredientMatch {
  const product = PRODUCT_BY_ID[ingredient.product];
  const food = foodsFor(product, foods, now).at(0);
  const state = !food ? 'missing' : isOverdue(food, now) ? 'review-first' : 'available';
  return { product, amount: ingredient.amount, state, food, useSoon: food ? shouldUseSoon(food, now) : false };
}

export function matchRecipe(recipe: Recipe, foods: readonly FoodItem[], now: Date): RecipeMatch {
  const ingredients = recipe.ingredients.map((ingredient) => matchIngredient(ingredient, foods, now));
  return {
    recipe,
    ingredients,
    useSoon: ingredients.flatMap((i) => (i.useSoon && i.food ? [i.food] : [])),
    missing: ingredients.filter((i) => i.state === 'missing'),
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
