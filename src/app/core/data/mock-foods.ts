import { FoodItem } from '@core/models';
import { addDays, addHours, atTime, startOfDay } from '@core/utils/date.utils';

/** Seed foods, relative to `now`, covering every review status. */
export function createMockFoods(now: Date): FoodItem[] {
  const ago = (days: number, hour = 12): string => atTime(addDays(now, -days), hour).toISOString();
  const review = (days: number): string => startOfDay(addDays(now, days)).toISOString();

  return [
    {
      id: 'f-sopa', name: 'Sopa de verduras', category: 'preparados', quantity: 4, unit: 'porciones',
      dateType: 'preparacion', date: ago(3, 19), storedAt: ago(3, 20), location: 'refrigerador',
      reviewDate: review(-1), addedBy: 'm-maria', createdAt: ago(3, 20),
      notes: 'En el recipiente de vidrio con tapa azul.',
    },
    {
      id: 'f-pollo', name: 'Pollo cocido', category: 'carnes', quantity: 2, unit: 'porciones',
      dateType: 'preparacion', date: ago(2, 13), storedAt: ago(2, 14), location: 'refrigerador',
      reviewDate: review(0), addedBy: 'm-maria', createdAt: ago(2, 14),
    },
    {
      id: 'f-leche', name: 'Leche (abierta)', category: 'lacteos', quantity: 1, unit: 'l',
      dateType: 'apertura', date: ago(2, 8), storedAt: ago(2, 8), location: 'refrigerador',
      reviewDate: review(1), addedBy: 'm-luis', createdAt: ago(2, 8),
    },
    {
      id: 'f-arroz', name: 'Arroz con menestra', category: 'preparados', quantity: 3, unit: 'porciones',
      dateType: 'preparacion', date: ago(1, 13), storedAt: ago(1, 15), location: 'congelador',
      reviewDate: review(2), addedBy: 'm-maria', createdAt: ago(1, 15),
    },
    {
      id: 'f-frutillas', name: 'Frutillas', category: 'frutas', quantity: 30, unit: 'unidades',
      dateType: 'compra', date: addHours(now, -2).toISOString(), storedAt: addHours(now, -2).toISOString(),
      location: 'refrigerador', reviewDate: review(4), addedBy: 'm-luis', createdAt: addHours(now, -2).toISOString(),
    },
    {
      id: 'f-yogur', name: 'Yogur natural', category: 'lacteos', quantity: 4, unit: 'unidades',
      dateType: 'compra', date: ago(2, 10), storedAt: ago(2, 11), location: 'refrigerador',
      reviewDate: review(3), addedBy: 'm-ana', createdAt: ago(2, 11),
    },
    {
      id: 'f-queso', name: 'Queso fresco', category: 'lacteos', quantity: 250, unit: 'g',
      dateType: 'compra', date: ago(1, 10), storedAt: ago(1, 11), location: 'refrigerador',
      reviewDate: review(3), addedBy: 'm-maria', createdAt: ago(1, 11),
    },
    {
      id: 'f-manzanas', name: 'Manzanas', category: 'frutas', quantity: 6, unit: 'unidades',
      dateType: 'compra', date: ago(2, 10), storedAt: ago(2, 11), location: 'refrigerador',
      reviewDate: review(6), addedBy: 'm-luis', createdAt: ago(2, 11),
    },
    {
      id: 'f-carne', name: 'Carne molida', category: 'carnes', quantity: 1, unit: 'kg',
      dateType: 'compra', date: ago(4, 10), storedAt: ago(4, 11), location: 'congelador',
      reviewDate: review(20), addedBy: 'm-maria', createdAt: ago(4, 11),
      notes: 'Dividida en 4 bolsas con etiqueta.',
    },
    {
      id: 'f-arvejas', name: 'Arvejas congeladas', category: 'verduras', quantity: 1, unit: 'paquetes',
      dateType: 'compra', date: ago(6, 10), storedAt: ago(6, 11), location: 'congelador',
      reviewDate: review(25), addedBy: 'm-ana', createdAt: ago(6, 11),
    },
    {
      id: 'f-pan', name: 'Pan integral', category: 'granos', quantity: 1, unit: 'paquetes',
      dateType: 'compra', date: ago(1, 9), storedAt: ago(1, 9), location: 'despensa',
      reviewDate: review(4), addedBy: 'm-sofia', createdAt: ago(1, 9),
    },
    {
      id: 'f-lentejas', name: 'Lentejas', category: 'granos', quantity: 500, unit: 'g',
      dateType: 'compra', date: ago(10, 10), storedAt: ago(10, 11), location: 'despensa',
      reviewDate: review(30), addedBy: 'm-maria', createdAt: ago(10, 11),
    },
  ];
}
