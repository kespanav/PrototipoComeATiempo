import { WeekDay } from '@core/models';

export const HOUR_MS = 3_600_000;
export const DAY_MS = 24 * HOUR_MS;

export function startOfDay(date: Date): Date {
  const result = new Date(date);
  result.setHours(0, 0, 0, 0);
  return result;
}

export function addDays(date: Date, days: number): Date {
  const result = new Date(date);
  result.setDate(result.getDate() + days);
  return result;
}

export function addHours(date: Date, hours: number): Date {
  return new Date(date.getTime() + hours * HOUR_MS);
}

export function atTime(date: Date, hours: number, minutes = 0): Date {
  const result = new Date(date);
  result.setHours(hours, minutes, 0, 0);
  return result;
}

/** Whole calendar days from `from` to `target` (negative when target is in the past). */
export function calendarDayDiff(target: Date, from: Date): number {
  return Math.round((startOfDay(target).getTime() - startOfDay(from).getTime()) / DAY_MS);
}

export function isSameDay(a: Date, b: Date): boolean {
  return calendarDayDiff(a, b) === 0;
}

const pad = (value: number): string => String(value).padStart(2, '0');

/** Formats a date for `<input type="date">` (local time). */
export function toDateInput(date: Date): string {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

/** Formats a date for `<input type="datetime-local">` (local time). */
export function toDateTimeInput(date: Date): string {
  return `${toDateInput(date)}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

/** Parses `yyyy-MM-dd` as local midnight. */
export function fromDateInput(value: string): Date {
  const [year, month, day] = value.split('-').map(Number);
  return new Date(year, month - 1, day);
}

const capitalize = (text: string): string => text.charAt(0).toUpperCase() + text.slice(1);

export function formatLongDate(date: Date): string {
  const text = new Intl.DateTimeFormat('es-ES', { weekday: 'long', day: 'numeric', month: 'long' }).format(date);
  return capitalize(text);
}

export function formatShortDate(date: Date): string {
  return new Intl.DateTimeFormat('es-ES', { day: 'numeric', month: 'short' }).format(date);
}

export function formatDateTime(date: Date): string {
  return new Intl.DateTimeFormat('es-ES', { dateStyle: 'medium', timeStyle: 'short' }).format(date);
}

/** Monday-based weekday index. */
export function weekDayOf(date: Date): WeekDay {
  return ((date.getDay() + 6) % 7) as WeekDay;
}

export function dayOfYear(date: Date): number {
  const start = new Date(date.getFullYear(), 0, 0);
  return Math.floor((startOfDay(date).getTime() - start.getTime()) / DAY_MS);
}
