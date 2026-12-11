import { Injectable, computed, inject } from '@angular/core';
import { createMockWaste } from '@core/data/mock-organization';
import { WasteRecord } from '@core/models';
import { recordsOfMonth, totalsByReason } from '@core/utils/waste.utils';
import { BaseLocalRepository } from './storage/base-local-repository';
import { ClockService } from './clock.service';

@Injectable({ providedIn: 'root' })
export class WasteService extends BaseLocalRepository<WasteRecord> {
  private readonly clock = inject(ClockService);

  protected override get storageKey(): string {
    return 'waste';
  }

  readonly history = computed(() => [...this.items()].sort((a, b) => b.date.localeCompare(a.date)));
  readonly thisMonth = computed(() => recordsOfMonth(this.items(), this.clock.now()));
  readonly monthTotals = computed(() => totalsByReason(this.thisMonth()));

  protected override seed(): WasteRecord[] {
    return createMockWaste(new Date());
  }
}
