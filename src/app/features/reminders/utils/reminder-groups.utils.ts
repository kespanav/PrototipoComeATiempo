import { CATEGORY_EMOJI, LOCATION_LABELS } from '@core/data/labels';
import { FoodItem, Reminder } from '@core/models';
import { calendarDayDiff } from '@core/utils/date.utils';

export interface ReminderRow {
  id: string;
  title: string;
  emoji: string;
  when: string;
  place: string;
  done: boolean;
  foodId: string | null;
}

export type ReminderGroupId = 'atrasados' | 'hoy' | 'proximos' | 'completados';

export function reminderWhen(iso: string, now: Date): string {
  const date = new Date(iso);
  const time = new Intl.DateTimeFormat('es-ES', { hour: '2-digit', minute: '2-digit' }).format(date);
  const days = calendarDayDiff(date, now);
  const labels: Record<number, string> = { [-1]: 'Ayer', 0: 'Hoy', 1: 'Mañana' };
  const day = labels[days] ?? new Intl.DateTimeFormat('es-ES', { weekday: 'short', day: 'numeric', month: 'short' }).format(date);
  return `${day}, ${time}`;
}

export function toReminderRow(reminder: Reminder, food: FoodItem | undefined, now: Date): ReminderRow {
  return {
    id: reminder.id,
    title: food ? `Revisar ${food.name}` : reminder.title,
    emoji: food ? CATEGORY_EMOJI[food.category] : '🔔',
    when: reminderWhen(reminder.remindAt, now),
    place: food ? LOCATION_LABELS[food.location] : 'Alimento eliminado',
    done: reminder.done,
    foodId: food?.id ?? null,
  };
}

/** Splits reminders into overdue, today, upcoming and completed. */
export function groupOf(reminder: Reminder, now: Date): ReminderGroupId {
  if (reminder.done) return 'completados';
  const days = calendarDayDiff(new Date(reminder.remindAt), now);
  if (days < 0) return 'atrasados';
  return days === 0 ? 'hoy' : 'proximos';
}
