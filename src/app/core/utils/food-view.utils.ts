import { CATEGORY_EMOJI, LOCATION_ICONS, LOCATION_LABELS, SWAP_LOCATION } from '@core/data/labels';
import { FoodEntry, ReviewStatus } from '@core/models';
import { formatQuantity } from './quantity.utils';
import { reviewHint } from './review-status.utils';
import { firstName } from './text.utils';

/** Ready-to-render data of a food for cards and lists. */
export interface FoodView {
  id: string;
  name: string;
  emoji: string;
  photoUrl?: string;
  status: ReviewStatus;
  locationLabel: string;
  locationIcon: string;
  /** Fridge ⇄ freezer: where the food can be moved with one tap. */
  moveTo?: { label: string; icon: string };
  hint: string;
  quantityText: string;
  addedByName: string;
  addedBy: string;
}

const STATUS_PRIORITY: Record<ReviewStatus, number> = {
  'pendiente-revision': 0,
  'revision-proxima': 1,
  nuevo: 2,
  'al-dia': 3,
};

export function toFoodView(entry: FoodEntry, now: Date, memberName: (id: string) => string): FoodView {
  const { item, status } = entry;
  const addedByName = memberName(item.addedBy);
  const target = SWAP_LOCATION[item.location];
  return {
    id: item.id,
    name: item.name,
    emoji: CATEGORY_EMOJI[item.category],
    photoUrl: item.photoUrl,
    status,
    locationLabel: LOCATION_LABELS[item.location],
    locationIcon: LOCATION_ICONS[item.location],
    moveTo: target && { label: LOCATION_LABELS[target].toLowerCase(), icon: LOCATION_ICONS[target] },
    hint: status === 'nuevo' ? `Registrado hoy por ${firstName(addedByName)}` : reviewHint(item.reviewDate, now),
    quantityText: formatQuantity(item.quantity, item.unit),
    addedByName,
    addedBy: item.addedBy,
  };
}

/** Pending first, then soon, new and up to date; ties by review date. */
export function byAttention(a: FoodEntry, b: FoodEntry): number {
  return STATUS_PRIORITY[a.status] - STATUS_PRIORITY[b.status] || a.item.reviewDate.localeCompare(b.item.reviewDate);
}
