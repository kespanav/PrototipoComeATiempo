import { Injectable, computed, inject, signal } from '@angular/core';
import { CONDITION_BY_ID, HEALTH_CONDITIONS } from '@core/data/health-conditions';
import { HealthConditionId } from '@core/models';
import { RoleService } from './role.service';
import { LocalStorageService } from './storage/local-storage.service';

const HEALTH_KEY = 'health-profile';

type HealthProfiles = Record<string, HealthConditionId[]>;

/**
 * Conditions each person says they already have, only to choose recipes.
 * Sensitive data: every user sees only their own and it stays in this browser.
 */
@Injectable({ providedIn: 'root' })
export class HealthProfileService {
  private readonly storage = inject(LocalStorageService);
  private readonly role = inject(RoleService);
  // TODO(supabase): protect this table with row level security (only its owner can read it).
  private readonly state = signal<HealthProfiles>(this.storage.read<HealthProfiles>(HEALTH_KEY) ?? {});

  readonly conditionIds = computed<readonly HealthConditionId[]>(() =>
    (this.state()[this.role.profile().memberId] ?? []).filter((id) => id in CONDITION_BY_ID),
  );
  readonly conditions = computed(() => HEALTH_CONDITIONS.filter(({ id }) => this.conditionIds().includes(id)));

  toggle(id: HealthConditionId): void {
    const current = this.conditionIds();
    this.save(current.includes(id) ? current.filter((other) => other !== id) : [...current, id]);
  }

  clear(): void {
    this.save([]);
  }

  reset(): void {
    this.state.set({});
    this.storage.remove(HEALTH_KEY);
  }

  private save(ids: readonly HealthConditionId[]): void {
    const next = { ...this.state(), [this.role.profile().memberId]: [...ids] };
    this.state.set(next);
    this.storage.write(HEALTH_KEY, next);
  }
}
