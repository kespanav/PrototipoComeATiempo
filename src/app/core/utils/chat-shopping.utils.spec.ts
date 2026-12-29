import { ChatIngredientStock, ShoppingItem } from '@core/models';
import { chatPurchasePlan } from './chat-shopping.utils';

const stock = (name: string, shortage: number, unit: ChatIngredientStock['ingredient']['unit'] = 'unidades'): ChatIngredientStock => ({
  ingredient: { name, quantity: shortage + 1, unit }, state: 'partial', current: 1, pendingReview: 0, shortage,
});
const item = (name: string, quantity?: string, bought = false): ShoppingItem => ({
  id: name, name, quantity, bought, createdAt: '',
});

describe('Chat shopping plan', () => {
  it('adds only the shortage for a new ingredient, including uncatalogued products', () => {
    expect(chatPurchasePlan(stock('láminas de lasaña', 12), [])).toEqual({ state: 'add', quantity: 12 });
    expect(chatPurchasePlan(stock('Manzana', 0), [])).toEqual({ state: 'none' });
  });
  it('recognizes compatible units and keeps sufficient pending quantities unchanged', () => {
    expect(chatPurchasePlan(stock('Tomate', 500, 'g'), [item('Tomates', '1 kg')])).toEqual({ state: 'listed' });
    expect(chatPurchasePlan(stock('Cebolla', 1), [item('Cebollas', '1 unidad')])).toEqual({ state: 'listed' });
  });
  it('increases an existing entry only by the missing amount', () => {
    expect(chatPurchasePlan(stock('Tomate', 500, 'g'), [item('Tomates', '0,2 kg')])).toEqual({
      state: 'update', itemId: 'Tomates', quantity: 500,
    });
    expect(chatPurchasePlan(stock('Manzana', 3), [item('Manzanas', '1 unidad')])).toEqual({
      state: 'update', itemId: 'Manzanas', quantity: 3,
    });
  });
  it('does not duplicate an ambiguous pending item or count one already bought', () => {
    expect(chatPurchasePlan(stock('Cebolla', 2), [item('Cebolla', '1 bolsa grande')])).toEqual({ state: 'check' });
    expect(chatPurchasePlan(stock('Cebolla', 2), [item('Cebolla', undefined)])).toEqual({ state: 'check' });
    expect(chatPurchasePlan(stock('Cebolla', 2), [item('Cebolla', '1 unidad', true)])).toEqual({ state: 'add', quantity: 2 });
  });
  it('does not confuse ingredients that are different foods', () => {
    expect(chatPurchasePlan(stock('Pollo', 200, 'g'), [item('Pollo cocido', '1 kg')])).toEqual({ state: 'add', quantity: 200 });
  });
});
