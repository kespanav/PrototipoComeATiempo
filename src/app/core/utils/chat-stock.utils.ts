import { ChatIngredient, ChatIngredientStock, FoodItem } from '@core/models';
import { exactProduct, matchesChatIngredient } from './chat-ingredient-name.utils';
import { isOverdue } from './recipe-match.utils';
import { stockInUnit } from './recipe-stock.utils';

const round = (quantity: number) => Math.round(quantity * 100) / 100;

export function compareChatIngredient(ingredient: ChatIngredient, foods: readonly FoodItem[], now: Date): ChatIngredientStock {
  const matches = foods.filter((food) => food.quantity > 0 && matchesChatIngredient(ingredient.name, food));
  const product = exactProduct(ingredient.name);
  const fresh = stockInUnit(matches.filter((food) => !isOverdue(food, now)), product, ingredient.unit);
  const overdue = stockInUnit(matches.filter((food) => isOverdue(food, now)), product, ingredient.unit);
  const needed = ingredient.quantity;
  const deficit = Math.max(0, needed - fresh.total - overdue.total);
  const shortage = fresh.unknown || overdue.unknown ? 0 :
    ingredient.unit === 'unidades' && Number.isInteger(needed) ? Math.ceil(deficit - 0.000001) : Math.ceil((deficit - 0.000001) * 100) / 100;
  const state = fresh.total >= needed - 0.000001 ? 'available' :
    overdue.total > 0 || overdue.unknown ? 'review' :
      fresh.unknown ? 'unknown' : matches.length ? 'partial' : 'missing';
  return { ingredient, state, current: round(fresh.total), pendingReview: round(overdue.total), shortage: Math.max(0, shortage) };
}
