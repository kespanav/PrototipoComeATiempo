import { FoodDraft, FoodItem } from '@core/models';

/** The two inventories: what was bought and what was already cooked. */
export type FoodKind = 'productos' | 'preparadas';

export const FOOD_KINDS: readonly FoodKind[] = ['productos', 'preparadas'];

/** It is worked out from the food, so nothing else has to be stored. */
export function kindOf(food: Pick<FoodItem, 'dateType' | 'category'>): FoodKind {
  return food.dateType === 'preparacion' || food.category === 'preparados' ? 'preparadas' : 'productos';
}

/** Any text of the URL → a valid inventory. */
export const toFoodKind = (value: unknown): FoodKind => (value === 'preparadas' ? 'preparadas' : 'productos');

export const routeOfKind = (kind: FoodKind): string => (kind === 'preparadas' ? '/inventario/preparadas' : '/inventario');

/** Values of the form that make a food belong to the chosen inventory, keeping its category when it fits. */
export function defaultsOfKind(kind: FoodKind, category: FoodDraft['category']): Pick<FoodDraft, 'category' | 'unit' | 'dateType'> {
  if (kind === 'preparadas') return { category: 'preparados', unit: 'porciones', dateType: 'preparacion' };
  return { category: category === 'preparados' ? 'otros' : category, unit: 'unidades', dateType: 'compra' };
}
