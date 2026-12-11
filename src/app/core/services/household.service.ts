import { Injectable, computed } from '@angular/core';
import { AVATAR_COLORS, createMockHousehold } from '@core/data/mock-household';
import { HouseholdMember, Role } from '@core/models';
import { firstName } from '@core/utils/text.utils';
import { BaseLocalRepository } from './storage/base-local-repository';

@Injectable({ providedIn: 'root' })
export class HouseholdService extends BaseLocalRepository<HouseholdMember> {
  protected override get storageKey(): string {
    return 'household';
  }

  readonly count = computed(() => this.items().length);

  protected override seed(): HouseholdMember[] {
    return createMockHousehold();
  }

  nameOf(memberId: string): string {
    return this.getById(memberId)?.name ?? 'Alguien del hogar';
  }

  firstNameOf(memberId: string): string {
    return firstName(this.nameOf(memberId));
  }

  addMember(name: string, role: Role): HouseholdMember {
    const avatarColor = AVATAR_COLORS[this.items().length % AVATAR_COLORS.length];
    return this.create({ name: name.trim(), role, avatarColor });
  }

  changeRole(memberId: string, role: Role): void {
    this.update(memberId, { role });
  }
}
