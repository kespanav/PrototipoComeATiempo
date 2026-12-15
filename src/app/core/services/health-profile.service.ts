import { Injectable, computed, inject, signal } from '@angular/core';
import { CONDITION_BY_ID, HEALTH_CONDITIONS } from '@core/data/health-conditions';
import { HealthConditionId } from '@core/models';
import { RoleService } from './role.service';
import { LocalStorageService } from './storage/local-storage.service';
import { SupabaseService } from './storage/supabase.service';

const HEALTH_KEY = 'health-profile';

type HealthProfiles = Record<string, HealthConditionId[]>;

/**
 * Conditions each person says they already have, only to choose recipes.
 * Sensitive data: every user sees only their own. Without Supabase it stays in this browser; with it,
 * the table `health_profiles` only lets its owner read it (Row Level Security).
 */
@Injectable({ providedIn: 'root' })
export class HealthProfileService {
  private readonly storage = inject(LocalStorageService);
  private readonly role = inject(RoleService);
  private readonly supabase = inject(SupabaseService);
  private readonly state = signal<HealthProfiles>(this.supabase.enabled ? {} : (this.storage.read<HealthProfiles>(HEALTH_KEY) ?? {}));
  /** With Supabase, only the conditions of the person who is logged in. */
  private readonly mine = signal<readonly HealthConditionId[]>([]);

  readonly conditionIds = computed<readonly HealthConditionId[]>(() =>
    (this.supabase.enabled ? this.mine() : (this.state()[this.role.profile().memberId] ?? [])).filter((id) => id in CONDITION_BY_ID),
  );
  readonly conditions = computed(() => HEALTH_CONDITIONS.filter(({ id }) => this.conditionIds().includes(id)));

  toggle(id: HealthConditionId): void {
    const current = this.conditionIds();
    this.save(current.includes(id) ? current.filter((other) => other !== id) : [...current, id]);
  }

  clear(): void {
    this.save([]);
  }

  async connect(): Promise<void> {
    const { data } = await this.supabase.client.from('health_profiles').select('conditions').maybeSingle();
    this.mine.set((data?.conditions ?? []) as HealthConditionId[]);
  }

  disconnect(): void {
    this.mine.set([]);
  }

  reset(): void {
    this.state.set({});
    this.storage.remove(HEALTH_KEY);
  }

  private save(ids: readonly HealthConditionId[]): void {
    if (this.supabase.enabled) {
      this.mine.set(ids);
      void this.supabase.client.from('health_profiles').upsert({ user_id: this.supabase.userId(), conditions: [...ids] });
      return;
    }
    const next = { ...this.state(), [this.role.profile().memberId]: [...ids] };
    this.state.set(next);
    this.storage.write(HEALTH_KEY, next);
  }
}
