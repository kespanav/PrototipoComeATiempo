import { MealPlanEntry, ShoppingItem, WasteRecord } from '@core/models';
import { addDays, atTime } from '@core/utils/date.utils';

export function createMockShopping(now: Date): ShoppingItem[] {
  const created = addDays(now, -1).toISOString();
  return [
    { id: 's-huevos', name: 'Huevos', quantity: '12 unidades', bought: false, createdAt: created },
    { id: 's-leche', name: 'Leche', quantity: '2 litros', bought: false, createdAt: created },
    { id: 's-tomates', name: 'Tomates', quantity: '1 kg', bought: false, createdAt: created },
    { id: 's-pan', name: 'Pan integral', bought: false, createdAt: created },
    { id: 's-detergente', name: 'Detergente para vajilla', bought: true, createdAt: created },
  ];
}

export function createMockMealPlan(): MealPlanEntry[] {
  return [
    { id: 'p-1', day: 0, mealType: 'almuerzo', description: 'Arroz con menestra', foodIds: ['f-arroz'] },
    { id: 'p-2', day: 0, mealType: 'cena', description: 'Sopa de verduras', foodIds: ['f-sopa'] },
    { id: 'p-3', day: 1, mealType: 'desayuno', description: 'Yogur con frutillas', foodIds: ['f-yogur', 'f-frutillas'] },
    { id: 'p-4', day: 2, mealType: 'almuerzo', description: 'Pollo con ensalada', foodIds: ['f-pollo'] },
    { id: 'p-5', day: 4, mealType: 'cena', description: 'Lentejas guisadas', foodIds: ['f-lentejas'] },
  ];
}

export function createMockWaste(now: Date): WasteRecord[] {
  const day = (offset: number): string => atTime(addDays(now, -offset), 20).toISOString();
  return [
    { id: 'w-1', foodName: 'Pan de molde', reason: 'olvidado', date: day(1) },
    { id: 'w-2', foodName: 'Lechuga', reason: 'mal-olor-o-aspecto', date: day(3), notes: 'Estaba al fondo del cajón.' },
    { id: 'w-3', foodName: 'Arroz blanco', reason: 'se-preparo-de-mas', date: day(5) },
    { id: 'w-4', foodName: 'Plátanos', reason: 'olvidado', date: day(7) },
    { id: 'w-5', foodName: 'Crema de leche', reason: 'mal-almacenado', date: day(40) },
  ];
}
