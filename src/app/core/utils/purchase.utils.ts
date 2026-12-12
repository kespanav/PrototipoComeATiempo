import { FIRST_REVIEW_DAYS } from '@core/data/products';
import { FoodDraft, ShoppingItem } from '@core/models';
import { addDays, startOfDay } from './date.utils';
import { findProduct, isNonFood } from './product.utils';
import { parseQuantity } from './quantity.utils';

/**
 * Food to register when a shopping item is bought; null when it is not a food.
 * Place, category and review date are editable suggestions, not conservation times.
 */
export function purchaseToFood(item: Pick<ShoppingItem, 'name' | 'quantity'>, now: Date): FoodDraft | null {
  if (isNonFood(item.name)) return null;
  const product = findProduct(item.name);
  const category = product?.category ?? 'otros';
  const amount = parseQuantity(item.quantity) ?? {
    quantity: item.quantity ? 1 : (product?.quantity ?? 1),
    unit: item.quantity ? ('unidades' as const) : (product?.unit ?? ('unidades' as const)),
  };
  return {
    name: item.name,
    category,
    ...amount,
    dateType: 'compra',
    date: now.toISOString(),
    location: product?.location ?? 'despensa',
    reviewDate: startOfDay(addDays(now, FIRST_REVIEW_DAYS[category])).toISOString(),
    notes: 'Agregado desde la lista de compras.',
  };
}
