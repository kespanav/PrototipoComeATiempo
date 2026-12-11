import { FoodEntry, FoodItem, ReviewStatus, StorageLocation } from '@core/models';
import { DAY_MS, calendarDayDiff } from './date.utils';

/** A review within this many days is shown as "Revisión próxima". */
export const REVIEW_SOON_DAYS = 2;

/**
 * Computes the review status of a food. It only describes the user's own
 * registration and review schedule; it never states whether a food is fit to eat.
 */
export function getReviewStatus(item: Pick<FoodItem, 'reviewDate' | 'createdAt'>, now: Date): ReviewStatus {
  const review = new Date(item.reviewDate).getTime();
  const current = now.getTime();
  if (review < current) return 'pendiente-revision';
  if (current - new Date(item.createdAt).getTime() < DAY_MS) return 'nuevo';
  if (review - current <= REVIEW_SOON_DAYS * DAY_MS) return 'revision-proxima';
  return 'al-dia';
}

export function buildFoodEntries(items: readonly FoodItem[], now: Date): FoodEntry[] {
  return items
    .map((item) => ({ item, status: getReviewStatus(item, now) }))
    .sort((a, b) => a.item.reviewDate.localeCompare(b.item.reviewDate));
}

/** Short, friendly text about when to review: "Revisar mañana", "Revisar en 3 días"… */
export function reviewHint(reviewDate: string, now: Date): string {
  const days = calendarDayDiff(new Date(reviewDate), now);
  if (days < -1) return `Revisión pendiente desde hace ${-days} días`;
  if (days === -1) return 'Revisión pendiente desde ayer';
  if (days === 0) return 'Revisar hoy';
  if (days === 1) return 'Revisar mañana';
  return `Revisar en ${days} días`;
}

export interface FoodStats {
  total: number;
  upcoming: number;
  pending: number;
  newToday: number;
}

export function summarizeStatuses(entries: readonly FoodEntry[]): FoodStats {
  const count = (status: ReviewStatus): number => entries.filter((e) => e.status === status).length;
  return {
    total: entries.length,
    upcoming: count('revision-proxima'),
    pending: count('pendiente-revision'),
    newToday: count('nuevo'),
  };
}

export interface LocationTotal {
  location: StorageLocation;
  count: number;
  percent: number;
}

export function totalsByLocation(items: readonly FoodItem[], locations: readonly StorageLocation[]): LocationTotal[] {
  const total = Math.max(items.length, 1);
  return locations.map((location) => {
    const count = items.filter((item) => item.location === location).length;
    return { location, count, percent: Math.round((count / total) * 100) };
  });
}
