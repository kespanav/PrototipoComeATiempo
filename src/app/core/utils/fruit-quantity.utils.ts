import { FoodItem, FoodUnit } from '@core/models';
import { findProduct } from './product.utils';
import { convertQuantity } from './unit-conversion.utils';

export function fruitCountFactor(food: Pick<FoodItem, 'name' | 'category' | 'unit'>): number | null {
  if (food.category !== 'frutas' || food.unit === 'unidades') return null;
  const product = findProduct(food.name);
  return product ? convertQuantity(1, food.unit, 'unidades', product) : null;
}

export function displayFoodQuantity(food: FoodItem): { quantity: number; unit: FoodUnit; approximate: boolean } {
  const factor = fruitCountFactor(food);
  return factor === null
    ? { quantity: food.quantity, unit: food.unit, approximate: false }
    : { quantity: Math.round(food.quantity * factor * 100) / 100, unit: 'unidades', approximate: true };
}
