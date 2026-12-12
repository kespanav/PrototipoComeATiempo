import { HEALTH_CONDITIONS } from '@core/data/health-conditions';
import { createMockFoods } from '@core/data/mock-foods';
import { PRODUCT_BY_ID } from '@core/data/products';
import { RECIPES } from '@core/data/recipes';
import { HealthConditionId, ProductId } from '@core/models';
import { addDays } from './date.utils';
import { findProduct, foodIsProduct, isNonFood } from './product.utils';
import { purchaseToFood } from './purchase.utils';
import { parseQuantity } from './quantity.utils';
import { bySuggestion, matchRecipe, shouldUseSoon } from './recipe-match.utils';

const now = new Date(2026, 11, 12, 15, 0);
const foods = createMockFoods(now);
const recipe = (id: string) => RECIPES.find((r) => r.id === id)!;

describe('product matching', () => {
  it('recognizes plurals, accents and extra words', () => {
    expect(findProduct('limón')?.id).toBe('limones');
    expect(findProduct('Leche (abierta)')?.id).toBe('leche');
    expect(findProduct('Leche sin lactosa')?.id).toBe('leche-sin-lactosa');
  });

  it('does not confuse other products or cooked dishes', () => {
    expect(findProduct('Crema de leche')).toBeUndefined();
    expect(findProduct('Aguacate')).toBeUndefined();
    expect(foodIsProduct({ name: 'Arroz con menestra', category: 'preparados' }, PRODUCT_BY_ID.arroz)).toBe(false);
    expect(foodIsProduct({ name: 'Leche (abierta)', category: 'lacteos' }, PRODUCT_BY_ID['leche-sin-lactosa'])).toBe(false);
  });
});

describe('purchases', () => {
  it('reads quantities written by hand', () => {
    expect(parseQuantity('12 unidades')).toEqual({ quantity: 12, unit: 'unidades' });
    expect(parseQuantity('2 litros')).toEqual({ quantity: 2, unit: 'l' });
    expect(parseQuantity('1/2 kg')).toEqual({ quantity: 0.5, unit: 'kg' });
    expect(parseQuantity('1 docena')).toEqual({ quantity: 12, unit: 'unidades' });
    expect(parseQuantity('un poco')).toBeUndefined();
  });

  it('creates a food with a review date, except for household products', () => {
    expect(purchaseToFood({ name: 'Leche', quantity: '2 litros' }, now)).toMatchObject({
      category: 'lacteos', location: 'refrigerador', quantity: 2, unit: 'l', dateType: 'compra',
    });
    expect(isNonFood('Detergente para vajilla')).toBe(true);
    expect(purchaseToFood({ name: 'Detergente para vajilla' }, now)).toBeNull();
  });
});

describe('recipe suggestions', () => {
  it('suggests the smoothie when milk and strawberries are close to their review date', () => {
    const match = matchRecipe(recipe('batido-frutilla'), foods, now);
    expect(match.missing).toEqual([]);
    expect(match.useSoon.map((food) => food.id)).toEqual(['f-leche', 'f-frutillas']);
    expect(RECIPES.map((r) => matchRecipe(r, foods, now)).sort(bySuggestion)[0].recipe.id).toBe('batido-frutilla');
  });

  it('asks to review first what is overdue, and reports what is missing', () => {
    const match = matchRecipe(recipe('ensalada-pollo'), foods, now);
    expect(match.ingredients.find((i) => i.product.id === 'pollo')?.state).toBe('review-first');
    expect(match.missing.map((i) => i.product.id)).toEqual(['lechuga', 'tomates', 'pepino']);
  });

  it('counts five days as close, but not six or an overdue date', () => {
    const at = (days: number) => ({ ...foods[0], reviewDate: addDays(now, days).toISOString() });
    expect([-1, 5, 6].map((days) => shouldUseSoon(at(days), now))).toEqual([false, true, false]);
  });
});

describe('recipes by health condition', () => {
  const recipesFor = (id: HealthConditionId) => RECIPES.filter((r) => r.conditions.includes(id));
  const uses = (id: HealthConditionId, products: ProductId[]) =>
    recipesFor(id).filter((r) => r.ingredients.some((i) => products.includes(i.product))).map((r) => r.id);

  it('offers at least three recipes for each condition', () => {
    for (const { id } of HEALTH_CONDITIONS) expect(recipesFor(id).length, id).toBeGreaterThanOrEqual(3);
  });

  it('keeps out the ingredients the guidance recommends limiting', () => {
    expect(uses('lactosa', ['leche', 'yogur', 'queso'])).toEqual([]);
    expect(uses('celiaquia', ['pan', 'fideos', 'avena', 'menestra'])).toEqual([]);
    expect(uses('diabetes', ['azucar', 'pan', 'arroz'])).toEqual([]);
  });
});
