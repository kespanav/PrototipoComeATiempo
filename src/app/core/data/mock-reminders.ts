import { Reminder } from '@core/models';
import { addDays, atTime } from '@core/utils/date.utils';

/** Seed reminders linked to the ids of `createMockFoods`. */
export function createMockReminders(now: Date): Reminder[] {
  const at = (days: number, hour = 9): string => atTime(addDays(now, days), hour).toISOString();
  const created = addDays(now, -3).toISOString();

  return [
    { id: 'r-sopa', foodId: 'f-sopa', title: 'Revisar Sopa de verduras', remindAt: at(-1), done: false, createdAt: created },
    { id: 'r-pollo', foodId: 'f-pollo', title: 'Revisar Pollo cocido', remindAt: at(0, 8), done: false, createdAt: created },
    { id: 'r-leche', foodId: 'f-leche', title: 'Revisar Leche (abierta)', remindAt: at(1), done: false, createdAt: created },
    { id: 'r-arroz', foodId: 'f-arroz', title: 'Revisar Arroz con menestra', remindAt: at(2), done: false, createdAt: created },
    { id: 'r-queso', foodId: 'f-queso', title: 'Revisar Queso fresco', remindAt: at(3), done: false, createdAt: created },
    { id: 'r-frutillas', foodId: 'f-frutillas', title: 'Revisar Frutillas', remindAt: at(4), done: false, createdAt: created },
    { id: 'r-yogur', foodId: 'f-yogur', title: 'Revisar Yogur natural', remindAt: at(-1, 18), done: true, createdAt: created },
  ];
}
