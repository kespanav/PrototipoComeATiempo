import { createMockFoods } from '@core/data/mock-foods';
import { FoodItem } from '@core/models';
import { compareChatIngredient } from './chat-stock.utils';

const now = new Date(2026, 11, 12, 15);
const foods = createMockFoods(now);
const base = foods.find((food) => food.id === 'f-frutillas')!;
const item = (name: string, quantity: number, unit: FoodItem['unit'], id = name): FoodItem => ({
  ...base, id, name, quantity, unit, category: 'otros',
});

describe('Gemini recipe inventory comparison', () => {
  it('reports an uncatalogued missing ingredient and does not invent stock', () => {
    expect(compareChatIngredient({ name: 'Cilantro', quantity: 25, unit: 'g' }, foods, now)).toMatchObject({
      state: 'missing', shortage: 25, current: 0,
    });
  });

  it('recognizes a local synonym and adds compatible inventory lots', () => {
    const inventory = [item('Culantro', 0.01, 'kg'), item('Cilantro', 5, 'g')];
    expect(compareChatIngredient({ name: 'Cilantro', quantity: 25, unit: 'g' }, inventory, now)).toMatchObject({
      state: 'partial', shortage: 10, current: 15,
    });
  });

  it('converts legacy fruit weights into units using catalog equivalence', () => {
    const inventory = [{ ...base, quantity: 100, unit: 'g' as const }];
    expect(compareChatIngredient({ name: 'Fresas', quantity: 9, unit: 'unidades' }, inventory, now)).toMatchObject({
      state: 'partial', shortage: 3, current: 6,
    });
  });

  it('does not count incompatible units as zero or assert availability', () => {
    expect(compareChatIngredient({ name: 'Cilantro', quantity: 25, unit: 'g' }, [item('Cilantro', 1, 'paquetes')], now)).toMatchObject({
      state: 'unknown', shortage: 0,
    });
  });

  it('distinguishes pending review from current stock', () => {
    const past = { ...item('Cilantro', 25, 'g'), reviewDate: new Date(2026, 11, 10).toISOString() };
    expect(compareChatIngredient({ name: 'Cilantro', quantity: 25, unit: 'g' }, [past], now)).toMatchObject({
      state: 'review', pendingReview: 25, current: 0,
    });
  });

  it('does not count cooked chicken as raw chicken or juice as water', () => {
    expect(compareChatIngredient({ name: 'Pollo', quantity: 400, unit: 'g' }, foods, now).state).toBe('missing');
    expect(compareChatIngredient({ name: 'Agua', quantity: 1, unit: 'l' }, [item('Jugo', 1, 'l')], now).state).toBe('missing');
  });

  it('checks all quantities for a dish without relying on the static recipe catalog', () => {
    const inventory = [item('Pollo', 1, 'kg'), item('Cebolla', 1, 'unidades')];
    expect(compareChatIngredient({ name: 'Pollo', quantity: 800, unit: 'g' }, inventory, now).state).toBe('available');
    expect(compareChatIngredient({ name: 'Cebolla', quantity: 2, unit: 'unidades' }, inventory, now).shortage).toBe(1);
  });
});
