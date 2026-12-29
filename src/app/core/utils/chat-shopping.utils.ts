import { ChatIngredientStock, ChatPurchaseState, ShoppingItem } from '@core/models';
import { exactProduct, matchesChatIngredientName } from './chat-ingredient-name.utils';
import { parseQuantity } from './quantity.utils';
import { convertQuantity } from './unit-conversion.utils';

export type ChatPurchasePlan =
  | { state: Extract<ChatPurchaseState, 'none' | 'listed' | 'check'> }
  | { state: 'add'; quantity: number }
  | { state: 'update'; quantity: number; itemId: string };

/** Plans a purchase without duplicating pending products or guessing incompatible quantities. */
export function chatPurchasePlan(stock: ChatIngredientStock, items: readonly ShoppingItem[]): ChatPurchasePlan {
  const { ingredient, shortage } = stock;
  if (!Number.isFinite(shortage) || shortage <= 0) return { state: 'none' };
  const pending = items.filter((item) => !item.bought && matchesChatIngredientName(ingredient.name, item.name));
  if (!pending.length) return { state: 'add', quantity: shortage };

  const product = exactProduct(ingredient.name);
  const amounts = pending.map((item) => {
    const amount = parseQuantity(item.quantity, true);
    return amount ? convertQuantity(amount.quantity, amount.unit, ingredient.unit, product) : null;
  });
  const total = amounts.reduce<number>((sum, amount) => sum + (amount ?? 0), 0);
  if (total >= shortage - 0.000001) return { state: 'listed' };
  if (amounts.some((amount) => amount === null)) return { state: 'check' };

  // Keep existing quantities, increasing one pending entry by just the remaining deficit.
  const target = (amounts[0] ?? 0) + shortage - total;
  const factor = ingredient.unit === 'unidades' && Number.isInteger(ingredient.quantity) ? 1 : 100;
  return { state: 'update', itemId: pending[0].id, quantity: Math.ceil((target - 0.000001) * factor) / factor };
}
