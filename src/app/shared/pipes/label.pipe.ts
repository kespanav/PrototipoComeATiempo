import { Pipe, PipeTransform } from '@angular/core';
import {
  CATEGORY_LABELS,
  DATE_TYPE_LABELS,
  LOCATION_LABELS,
  MEAL_TYPE_LABELS,
  ROLE_LABELS,
  STATUS_LABELS,
  TIP_CATEGORY_LABELS,
  UNIT_LABELS,
  WASTE_REASON_LABELS,
} from '@core/data/labels';

const LABELS = {
  location: LOCATION_LABELS,
  category: CATEGORY_LABELS,
  dateType: DATE_TYPE_LABELS,
  status: STATUS_LABELS,
  wasteReason: WASTE_REASON_LABELS,
  tipCategory: TIP_CATEGORY_LABELS,
  mealType: MEAL_TYPE_LABELS,
  role: ROLE_LABELS,
  unit: UNIT_LABELS,
} as const;

export type LabelKind = keyof typeof LABELS;

/** Enum value → Spanish text: `{{ item.location | label: 'location' }}`. */
@Pipe({ name: 'label' })
export class LabelPipe implements PipeTransform {
  transform(value: string | null | undefined, kind: LabelKind): string {
    if (!value) return '';
    return (LABELS[kind] as Record<string, string>)[value] ?? value;
  }
}
