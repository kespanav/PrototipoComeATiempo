import { FoodItem, FoodUnit, Product } from '@core/models';
import { convertQuantity } from './unit-conversion.utils';

export function stockInUnit(foods: readonly FoodItem[], product: Product | undefined, unit: FoodUnit): { total: number; unknown: boolean } {
  let total = 0;
  let unknown = false;
  for (const food of foods) {
    if (food.quantity <= 0) continue;
    const amount = convertQuantity(food.quantity, food.unit, unit, product);
    if (amount === null) unknown = true;
    else total += amount;
  }
  return { total, unknown };
}
