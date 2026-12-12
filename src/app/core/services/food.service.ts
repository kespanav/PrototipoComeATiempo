import { Injectable, computed, inject } from '@angular/core';
import { createMockFoods } from '@core/data/mock-foods';
import { FoodEntry, FoodItem, STORAGE_LOCATIONS } from '@core/models';
import { buildFoodEntries, summarizeStatuses, totalsByLocation } from '@core/utils/review-status.utils';
import { looselyMatches } from '@core/utils/text.utils';
import { BaseLocalRepository } from './storage/base-local-repository';
import { ClockService } from './clock.service';

/** Household food inventory. */
@Injectable({ providedIn: 'root' })
export class FoodService extends BaseLocalRepository<FoodItem> {
  private readonly clock = inject(ClockService);

  protected override get storageKey(): string {
    return 'foods';
  }

  /** Every food with its computed review status, sorted by review date. */
  readonly entries = computed<FoodEntry[]>(() => buildFoodEntries(this.items(), this.clock.now()));
  readonly stats = computed(() => summarizeStatuses(this.entries()));
  readonly locationTotals = computed(() => totalsByLocation(this.items(), STORAGE_LOCATIONS));

  /** Foods that should be reviewed or used first (pending and soon). */
  readonly needsAttention = computed(() =>
    this.entries().filter((e) => e.status === 'pendiente-revision' || e.status === 'revision-proxima'),
  );

  protected override seed(): FoodItem[] {
    return createMockFoods(new Date());
  }

  /** Puts back a removed food with its original id. */
  restore(food: FoodItem): FoodItem {
    this.commit([...this.items(), food]);
    return food;
  }

  getEntry(id: string): FoodEntry | undefined {
    return this.entries().find((entry) => entry.item.id === id);
  }

  hasFoodLike(name: string): boolean {
    return this.items().some((item) => looselyMatches(item.name, name));
  }
}
