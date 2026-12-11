import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { MEAL_TYPE_LABELS } from '@core/data/labels';
import { MEAL_TYPES, MealPlanEntry, MealType } from '@core/models';
import { IconComponent } from '@shared/components';

@Component({
  selector: 'app-day-column',
  imports: [IconComponent],
  templateUrl: './day-column.component.html',
  styleUrl: './day-column.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DayColumnComponent {
  readonly dayLabel = input.required<string>();
  readonly isToday = input(false);
  readonly entries = input.required<MealPlanEntry[]>();
  readonly foodNames = input.required<Partial<Record<string, string>>>();
  readonly added = output<MealType>();
  readonly removed = output<string>();

  protected readonly labels = MEAL_TYPE_LABELS;
  protected readonly slots = computed(() =>
    MEAL_TYPES.map((type) => ({ type, entries: this.entries().filter((entry) => entry.mealType === type) })),
  );
}
