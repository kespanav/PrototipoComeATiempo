import { ChatIngredientStock } from '@core/models';
import { TestBed } from '@angular/core/testing';
import { DEMO_PASSWORD } from '@core/data/mock-accounts';
import { PRODUCT_BY_ID } from '@core/data/products';
import { AuthService } from './auth.service';
import { USE_SUPABASE } from './storage/supabase.service';
import { FoodService } from './food.service';
import { PurchaseService } from './purchase.service';
import { ReminderService } from './reminder.service';
import { ShoppingListService } from './shopping-list.service';

describe('PurchaseService', () => {
  let purchases: PurchaseService;
  let shopping: ShoppingListService;
  let foods: FoodService;

  beforeEach(async () => {
    TestBed.configureTestingModule({ providers: [{ provide: USE_SUPABASE, useValue: false }] });
    localStorage.clear();
    sessionStorage.clear();
    await TestBed.inject(AuthService).login('maria', DEMO_PASSWORD);
    purchases = TestBed.inject(PurchaseService);
    shopping = TestBed.inject(ShoppingListService);
    foods = TestBed.inject(FoodService);
  });

  it('moves a bought food to the inventory with its reminder, and takes it out when unchecked', () => {
    const before = foods.items().length;
    purchases.toggleBought('s-tomates');
    const foodId = shopping.getById('s-tomates')?.foodId ?? '';
    expect(foods.getById(foodId)).toMatchObject({ name: 'Tomates', quantity: 1, unit: 'kg' });
    expect(TestBed.inject(ReminderService).forFood(foodId).length).toBe(1);

    purchases.toggleBought('s-tomates');
    expect(foods.items().length).toBe(before);
    expect(TestBed.inject(ReminderService).forFood(foodId).length).toBe(0);
    expect(shopping.getById('s-tomates')?.bought).toBe(false);
  });

  it('keeps the food in the inventory when the bought items are cleared', () => {
    purchases.toggleBought('s-huevos');
    const foodId = shopping.getById('s-huevos')?.foodId ?? '';
    shopping.clearBought();
    expect(foods.getById(foodId)?.quantity).toBe(12);
  });

  it('does not add an ingredient twice', () => {
    const missing = (['leche', 'brocoli'] as const).map((id) => ({
      product: PRODUCT_BY_ID[id], amount: '1', state: 'missing' as const, useSoon: false,
    }));
    const before = shopping.items().length;
    purchases.addMissing(missing);
    purchases.addMissing(missing);
    expect(shopping.items().length).toBe(before + 1);
  });

  it('adds the missing amount rather than the default purchase quantity', () => {
    purchases.addMissing([{ product: PRODUCT_BY_ID.manzanas, amount: '4 unidades', state: 'missing', useSoon: false, shortage: { quantity: 2, unit: 'unidades' } }]);
    expect(shopping.items().find((item) => item.name === 'Manzanas')?.quantity).toBe('2 unidades');
  });


  it('adds chat shortages individually and in bulk without duplicates', () => {
    const rows: ChatIngredientStock[] = [
      { ingredient: { name: 'Cebolla', quantity: 3, unit: 'unidades' }, state: 'partial', current: 1, pendingReview: 0, shortage: 2 },
      { ingredient: { name: 'Pasta de tomate', quantity: 400, unit: 'g' }, state: 'missing', current: 0, pendingReview: 0, shortage: 400 },
    ];
    purchases.addChatMissing([rows[0]]);
    purchases.addChatMissing(rows);
    purchases.addChatMissing(rows);
    expect(shopping.items().filter((item) => item.name === 'Cebolla')).toHaveLength(1);
    expect(shopping.items().find((item) => item.name === 'Cebolla')?.quantity).toBe('2 unidades');
    expect(shopping.items().filter((item) => item.name === 'Pasta de tomate')).toHaveLength(1);
    expect(shopping.items().find((item) => item.name === 'Pasta de tomate')?.quantity).toBe('400 g');
    expect(purchases.chatPurchaseState(rows[0])).toBe('listed');
  });

  it('updates a pending quantity without adding another row', () => {
    const row: ChatIngredientStock = {
      ingredient: { name: 'Tomate', quantity: 2, unit: 'kg' }, state: 'partial', current: 0.5, pendingReview: 0, shortage: 1.5,
    };
    const before = shopping.items().length;
    purchases.addChatMissing([row]);
    expect(shopping.items()).toHaveLength(before);
    expect(shopping.getById('s-tomates')?.quantity).toBe('1,5 kg');
    expect(purchases.chatPurchaseState(row)).toBe('listed');
  });
  it('does not let a member undo a purchase registered by someone else', async () => {
    purchases.toggleBought('s-tomates');
    await TestBed.inject(AuthService).login('luis', DEMO_PASSWORD);
    purchases.toggleBought('s-tomates');
    expect(shopping.getById('s-tomates')?.bought).toBe(true);
  });
});
