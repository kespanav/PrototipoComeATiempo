import { FoodEntry, ReviewStatus, StorageLocation } from '@core/models';
import { normalizeText } from './text.utils';

export interface FoodFilter {
  location: StorageLocation | 'todos';
  status: ReviewStatus | 'todos';
  query: string;
}

export const EMPTY_FOOD_FILTER: FoodFilter = { location: 'todos', status: 'todos', query: '' };

export function filterFoodEntries(entries: readonly FoodEntry[], filter: FoodFilter): FoodEntry[] {
  const query = normalizeText(filter.query);
  return entries.filter(
    (entry) =>
      (filter.location === 'todos' || entry.item.location === filter.location) &&
      (filter.status === 'todos' || entry.status === filter.status) &&
      (query === '' || normalizeText(entry.item.name).includes(query)),
  );
}

export function countByLocation(entries: readonly FoodEntry[], location: StorageLocation | 'todos'): number {
  return location === 'todos' ? entries.length : entries.filter((e) => e.item.location === location).length;
}
