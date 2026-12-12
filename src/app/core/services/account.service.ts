import { Injectable, inject } from '@angular/core';
import { createMockAccounts } from '@core/data/mock-accounts';
import { AVATAR_COLORS } from '@core/data/mock-household';
import { Account, AccountProfile } from '@core/models';
import { HouseholdService } from './household.service';
import { BaseLocalRepository } from './storage/base-local-repository';

/** Login accounts. Names and roles of household accounts come from the family. */
@Injectable({ providedIn: 'root' })
export class AccountService extends BaseLocalRepository<Account> {
  private readonly household = inject(HouseholdService);

  protected override get storageKey(): string {
    return 'accounts';
  }

  protected override seed(): Account[] {
    // TODO(supabase): accounts live in supabase.auth; passwords are never handled by the app.
    return createMockAccounts();
  }

  findByUsername(username: string): Account | undefined {
    const wanted = username.trim().toLowerCase();
    return this.items().find((account) => account.username === wanted);
  }

  isUsernameTaken(username: string, exceptId?: string): boolean {
    const found = this.findByUsername(username);
    return found !== undefined && found.id !== exceptId;
  }

  profileOf(account: Account): AccountProfile {
    if (!account.memberId) {
      return { memberId: account.id, name: account.name ?? account.username, role: 'administrador', avatarColor: AVATAR_COLORS[5] };
    }
    const member = this.household.getById(account.memberId);
    return {
      memberId: account.memberId,
      name: member?.name ?? account.username,
      role: member?.role ?? 'integrante',
      avatarColor: member?.avatarColor ?? AVATAR_COLORS[0],
    };
  }

  ofMember(memberId: string): Account | undefined {
    return this.items().find((account) => account.memberId === memberId);
  }
}
