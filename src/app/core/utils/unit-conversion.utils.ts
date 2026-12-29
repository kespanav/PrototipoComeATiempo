import { FoodUnit, Product } from '@core/models';

const BASE_UNIT: Partial<Record<FoodUnit, [FoodUnit, number]>> = { kg: ['g', 1000], l: ['ml', 1000] };

const toBase = (quantity: number, unit: FoodUnit): [FoodUnit, number] => {
  const base = BASE_UNIT[unit];
  return base ? [base[0], quantity * base[1]] : [unit, quantity];
};

/** Converts between units of a product ("75 g" of strawberries → paquetes); null when unknown. */
export function convertQuantity(quantity: number, from: FoodUnit, to: FoodUnit, product?: Product): number | null {
  const [fromUnit, amount] = toBase(quantity, from);
  const [toUnit, toFactor] = toBase(1, to);
  if (fromUnit === toUnit) return amount / toFactor;
  if (!product) return null;
  const equal = Object.fromEntries([
    ...Object.entries(product.same ?? {}).map(([unit, value]) => toBase(value, unit as FoodUnit)),
    toBase(product.quantity, product.unit),
  ]) as Partial<Record<FoodUnit, number>>;
  const source = equal[fromUnit];
  const target = equal[toUnit];
  return source && target ? ((amount / source) * target) / toFactor : null;
}

