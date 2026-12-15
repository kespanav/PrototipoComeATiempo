import { TestBed } from '@angular/core/testing';
import { PRODUCT_BY_ID } from '@core/data/products';
import { RECIPES } from '@core/data/recipes';
import { FOOD_UNITS, FoodUse, ProductId } from '@core/models';
import { convertQuantity, planConsumption } from '@core/utils/consumption.utils';
import { kindOf } from '@core/utils/food-kind.utils';
import { FoodService } from './food.service';
import { RecipePreparationService } from './recipe-preparation.service';
import { ReminderService } from './reminder.service';
import { USE_SUPABASE } from './storage/supabase.service';

const recipe = (id: string) => RECIPES.find((r) => r.id === id)!;

describe('convertQuantity', () => {
  const convert = (product: ProductId, quantity: number, from: (typeof FOOD_UNITS)[number], to: (typeof FOOD_UNITS)[number]) =>
    convertQuantity(quantity, from, to, PRODUCT_BY_ID[product]);

  it('converts between units of the same kind and between known equivalents', () => {
    expect(convert('leche', 500, 'ml', 'l')).toBeCloseTo(0.5);
    expect(convert('tomates', 2, 'unidades', 'kg')).toBeCloseTo(0.25);
    expect(convert('arvejas', 75, 'g', 'paquetes')).toBeCloseTo(0.3);
    expect(convert('leche', 500, 'ml', 'g')).toBeNull();
  });

  it('can convert every ingredient to the unit in which the product is usually bought', () => {
    for (const { product, use } of RECIPES.flatMap((r) => r.ingredients)) {
      expect(convert(product, use[0], use[1], PRODUCT_BY_ID[product].unit), product).toBeGreaterThan(0);
    }
  });
});

describe('RecipePreparationService', () => {
  let service: RecipePreparationService;
  let foods: FoodService;
  const planned = (id: string): FoodUse[] =>
    planConsumption(recipe(id), foods.items(), new Date()).map(({ food, quantity }) => ({ foodId: food.id, quantity: quantity ?? 0 }));

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [{ provide: USE_SUPABASE, useValue: false }] });
    localStorage.clear();
    service = TestBed.inject(RecipePreparationService);
    foods = TestBed.inject(FoodService);
  });

  it('takes the ingredients out of the inventory', () => {
    service.prepare(recipe('yogur-frutas'), { uses: planned('yogur-frutas') });
    expect(['f-yogur', 'f-frutillas', 'f-manzanas'].map((id) => foods.getById(id)?.quantity)).toEqual([2, 425, 5]);
  });

  it('removes a food that runs out with its reminders, and brings everything back on undo', () => {
    const reminders = TestBed.inject(ReminderService);
    const before = [...foods.items()].sort((a, b) => a.id.localeCompare(b.id));
    service.prepare(recipe('arroz-con-leche'), { uses: planned('arroz-con-leche') });
    expect(foods.getById('f-leche')).toBeUndefined();
    expect(reminders.forFood('f-leche')).toEqual([]);

    service.undoLatest();
    expect([...foods.items()].sort((a, b) => a.id.localeCompare(b.id))).toEqual(before);
    expect(reminders.forFood('f-leche').length).toBe(1);
    expect(service.items()).toEqual([]);
  });

  it('keeps a part as a prepared meal with its reminder, and takes it out on undo', () => {
    const reminders = TestBed.inject(ReminderService);
    service.prepare(recipe('yogur-frutas'), { uses: planned('yogur-frutas'), leftover: { portions: 2, location: 'refrigerador' } });
    const id = service.latest()?.leftoverId ?? '';
    const meal = foods.getById(id)!;
    expect(meal).toMatchObject({ name: recipe('yogur-frutas').title, quantity: 2, unit: 'porciones' });
    expect(kindOf(meal)).toBe('preparadas');
    expect(reminders.forFood(id).length).toBe(1);

    service.undoLatest();
    expect(foods.getById(id)).toBeUndefined();
    expect(reminders.forFood(id)).toEqual([]);
  });

  it('separates bought products from prepared meals', () => {
    const prepared = foods.items().filter((food) => kindOf(food) === 'preparadas').map(({ id }) => id);
    expect(prepared).toEqual(['f-sopa', 'f-pollo', 'f-arroz']);
  });

  it('uses the open milk first and completes with the new one', () => {
    foods.update('f-leche', { quantity: 0.2 });
    const { id: _, ...milk } = foods.getById('f-leche')!;
    const fresh = foods.create({ ...milk, name: 'Leche', quantity: 2, reviewDate: new Date(Date.now() + 4 * 86_400_000).toISOString() });
    expect(planned('batido-frutilla').slice(0, 2)).toEqual([
      { foodId: 'f-leche', quantity: 0.2 },
      { foodId: fresh.id, quantity: 0.3 },
    ]);
  });

  it('never takes more than what is registered, and skips what is missing', () => {
    foods.update('f-manzanas', { quantity: 2 });
    expect(planned('compota-manzana')).toEqual([{ foodId: 'f-manzanas', quantity: 2 }]);
    expect(planned('pescado-horno')).toEqual([]);
  });
});
