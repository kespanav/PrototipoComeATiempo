import { Injectable, computed, inject } from '@angular/core';
import { MOCK_TIPS } from '@core/data/mock-tips';
import { Tip, TipCategory } from '@core/models';
import { dayOfYear } from '@core/utils/date.utils';
import { ClockService } from './clock.service';

/** Read-only conservation guide. */
@Injectable({ providedIn: 'root' })
export class TipService {
  private readonly clock = inject(ClockService);

  // TODO(supabase): tips could come from a read-only "tips" table.
  readonly tips: readonly Tip[] = MOCK_TIPS;

  /** Rotates daily. */
  readonly tipOfTheDay = computed(() => this.tips[dayOfYear(this.clock.now()) % this.tips.length]);

  getById(id: string): Tip | undefined {
    return this.tips.find((tip) => tip.id === id);
  }

  byCategory(category: TipCategory | null): readonly Tip[] {
    return category ? this.tips.filter((tip) => tip.category === category) : this.tips;
  }
}
