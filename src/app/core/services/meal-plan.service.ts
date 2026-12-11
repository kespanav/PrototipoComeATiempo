import { Injectable, computed } from '@angular/core';
import { createMockMealPlan } from '@core/data/mock-organization';
import { MealPlanEntry, WEEK_DAYS } from '@core/models';
import { BaseLocalRepository } from './storage/base-local-repository';

@Injectable({ providedIn: 'root' })
export class MealPlanService extends BaseLocalRepository<MealPlanEntry> {
  protected override get storageKey(): string {
    return 'meal-plan';
  }

  /** Entries grouped by weekday (index 0 = Monday). */
  readonly byDay = computed<MealPlanEntry[][]>(() =>
    WEEK_DAYS.map((day) => this.items().filter((entry) => entry.day === day)),
  );

  protected override seed(): MealPlanEntry[] {
    return createMockMealPlan();
  }
}
