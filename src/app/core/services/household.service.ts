import { Injectable, computed, inject, signal } from '@angular/core';
import { AVATAR_COLORS, DEFAULT_HOUSEHOLD_NAME, createMockHousehold } from '@core/data/mock-household';
import { HOUSEHOLD_ROLES, HouseholdMember, HouseholdRole } from '@core/models';
import { firstName } from '@core/utils/text.utils';
import { BaseLocalRepository } from './storage/base-local-repository';
import { LocalStorageService } from './storage/local-storage.service';
import { SupabaseService } from './storage/supabase.service';

const NAME_KEY = 'household-name';

@Injectable({ providedIn: 'root' })
export class HouseholdService extends BaseLocalRepository<HouseholdMember> {
  private readonly preferences = inject(LocalStorageService);
  private readonly supabase = inject(SupabaseService);
  private readonly householdName = signal(this.preferences.read<string>(NAME_KEY) ?? DEFAULT_HOUSEHOLD_NAME);

  protected override get storageKey(): string {
    return 'household';
  }

  readonly name = this.householdName.asReadonly();
  readonly count = computed(() => this.items().length);

  protected override seed(): HouseholdMember[] {
    return createMockHousehold();
  }

  /** Before the accounts existed, the person in charge of the household was called "administrador". */
  protected override upgrade(items: HouseholdMember[]): HouseholdMember[] {
    return items.map((member) => (HOUSEHOLD_ROLES.includes(member.role) ? member : { ...member, role: 'responsable' }));
  }

  override reset(): void {
    super.reset();
    this.rename(DEFAULT_HOUSEHOLD_NAME);
  }

  rename(name: string): void {
    this.householdName.set(name.trim());
    const id = this.supabase.householdId();
    if (!this.supabase.enabled) this.preferences.write(NAME_KEY, name.trim());
    else if (id) void this.supabase.client.from('households').update({ name: name.trim() }).eq('id', id);
  }

  /** With Supabase the name of the household is the one saved in its table. */
  async connectName(): Promise<void> {
    const id = this.supabase.householdId();
    if (!id) return;
    const { data } = await this.supabase.client.from('households').select('name').eq('id', id).maybeSingle();
    if (data?.name) this.householdName.set(data.name);
  }

  nameOf(memberId: string): string {
    return this.getById(memberId)?.name ?? 'Alguien del hogar';
  }

  firstNameOf(memberId: string): string {
    return firstName(this.nameOf(memberId));
  }

  addMember(name: string, role: HouseholdRole): HouseholdMember {
    const avatarColor = AVATAR_COLORS[this.items().length % AVATAR_COLORS.length];
    return this.create({ name: name.trim(), role, avatarColor });
  }

  /** The household always keeps someone in charge. Returns false when the change would leave none. */
  changeRole(memberId: string, role: HouseholdRole): boolean {
    const inCharge = this.items().filter((member) => member.role === 'responsable');
    if (role !== 'responsable' && inCharge.length === 1 && inCharge[0].id === memberId) return false;
    this.update(memberId, { role });
    return true;
  }
}
