import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { WEEK_DAY_LABELS, WEEK_DAY_SHORT } from '@core/data/labels';
import { MealPlanEntry, MealType, WEEK_DAYS, WeekDay } from '@core/models';
import { ClockService } from '@core/services/clock.service';
import { FoodService } from '@core/services/food.service';
import { HouseholdService } from '@core/services/household.service';
import { MealPlanService } from '@core/services/meal-plan.service';
import { ToastService } from '@core/services/toast.service';
import { weekDayOf } from '@core/utils/date.utils';
import { byAttention, toFoodView } from '@core/utils/food-view.utils';
import { IconComponent, ModalSheetComponent, PageHeaderComponent, SafetyDisclaimerComponent, StatusBadgeComponent } from '@shared/components';
import { DayColumnComponent } from '../../components/day-column/day-column.component';
import { MealFormComponent } from '../../components/meal-form/meal-form.component';

@Component({
  selector: 'app-meal-planner',
  imports: [PageHeaderComponent, SafetyDisclaimerComponent, StatusBadgeComponent, IconComponent, ModalSheetComponent, DayColumnComponent, MealFormComponent],
  templateUrl: './meal-planner.component.html',
  styleUrl: './meal-planner.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MealPlannerComponent {
  private readonly plan = inject(MealPlanService);
  private readonly foodService = inject(FoodService);
  private readonly household = inject(HouseholdService);
  private readonly clock = inject(ClockService);
  private readonly toast = inject(ToastService);

  protected readonly today = computed(() => weekDayOf(this.clock.now()));
  protected readonly selectedDay = signal<WeekDay>(weekDayOf(new Date()));
  protected readonly formTarget = signal<{ day: WeekDay; mealType: MealType } | null>(null);

  protected readonly days = computed(() =>
    WEEK_DAYS.map((day) => ({ day, label: WEEK_DAY_LABELS[day], short: WEEK_DAY_SHORT[day], entries: this.plan.byDay()[day] })),
  );

  /** Inventory sorted so foods with a pending or close review appear first. */
  protected readonly foods = computed(() => {
    const now = this.clock.now();
    return [...this.foodService.entries()].sort(byAttention).map((entry) => toFoodView(entry, now, (id) => this.household.nameOf(id)));
  });
  protected readonly useSoon = computed(() => this.foods().filter((f) => f.status === 'pendiente-revision' || f.status === 'revision-proxima'));
  protected readonly foodNames = computed(() => Object.fromEntries(this.foodService.items().map((f) => [f.id, f.name])));

  protected openForm(day: WeekDay, mealType: MealType = 'almuerzo'): void {
    this.formTarget.set({ day, mealType });
  }

  protected save(entry: Omit<MealPlanEntry, 'id'>): void {
    this.plan.create(entry);
    this.formTarget.set(null);
    this.selectedDay.set(entry.day);
    this.toast.success(`Agregamos "${entry.description}" al ${WEEK_DAY_LABELS[entry.day].toLowerCase()}.`);
  }

  protected remove(id: string): void {
    this.plan.remove(id);
  }
}
