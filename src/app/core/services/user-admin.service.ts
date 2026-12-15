import { Injectable, computed, inject } from '@angular/core';
import { AccessEndReason, Account, AccountDraft, AccountView } from '@core/models';
import { accountStatus, isOpen } from '@core/utils/access.utils';
import { hashPassword } from '@core/utils/password.utils';
import { AVATAR_COLORS } from '@core/data/mock-household';
import { AccessLogService } from './access-log.service';
import { AccountService } from './account.service';
import { AdminApiService } from './admin-api.service';
import { AuthService } from './auth.service';
import { ClockService } from './clock.service';
import { HouseholdService } from './household.service';
import { RoleService } from './role.service';
import { SupabaseService } from './storage/supabase.service';
import { ToastService } from './toast.service';

/**
 * What the administrator does with the accounts. Nobody can block, sign out or delete themselves here.
 * With Supabase, creating, renaming, changing passwords and deleting go through `AdminApiService`.
 * `create` and `edit` return false when the household would be left without anyone in charge and
 * null when the change could not be saved (the person was already told).
 */
@Injectable({ providedIn: 'root' })
export class UserAdminService {
  private readonly accounts = inject(AccountService);
  private readonly accessLog = inject(AccessLogService);
  private readonly household = inject(HouseholdService);
  private readonly auth = inject(AuthService);
  private readonly roles = inject(RoleService);
  private readonly clock = inject(ClockService);
  private readonly toast = inject(ToastService);
  private readonly api = inject(AdminApiService);
  private readonly online = inject(SupabaseService).enabled;

  readonly users = computed<AccountView[]>(() => {
    const history = this.accessLog.history();
    const now = this.clock.now();
    return this.accounts.items().map((account) => ({
      ...this.accounts.profileOf(account),
      account,
      status: accountStatus(account, history, now),
      openSessions: history.filter((record) => record.accountId === account.id && isOpen(record)).length,
      lastAccess: history.find((record) => record.accountId === account.id),
      isMe: account.id === this.auth.account()?.id,
    }));
  });
  /** People of the family who cannot log in yet. */
  readonly membersWithoutAccount = computed(() => this.household.items().filter(({ id }) => !this.accounts.ofMember(id)));

  async create(draft: AccountDraft, password: string): Promise<boolean | null> {
    if (!this.canManage()) return false;
    const username = draft.username.trim().toLowerCase();
    if (this.online) {
      if (draft.role !== 'administrador' && draft.memberId && !this.editMember(draft.memberId, draft)) return false;
      const avatarColor = AVATAR_COLORS[this.household.count() % AVATAR_COLORS.length];
      if (!(await this.api.send('create', { ...draft, username, password, avatarColor }))) return null;
      this.toast.success(`Creamos la cuenta de ${draft.name.trim()}. Ya puede entrar con el usuario ${username}.`);
      return true;
    }
    const base = { username, password: await hashPassword(password), blocked: false, createdAt: new Date().toISOString() };
    if (draft.role === 'administrador') {
      this.accounts.create({ ...base, name: draft.name.trim() });
    } else {
      if (draft.memberId && !this.editMember(draft.memberId, draft)) return false;
      const memberId = draft.memberId || this.household.addMember(draft.name, draft.role).id;
      this.accounts.create({ ...base, memberId });
    }
    this.toast.success(`Creamos la cuenta de ${draft.name.trim()}. Ya puede entrar con el usuario ${base.username}.`);
    return true;
  }

  async edit(account: Account, draft: AccountDraft): Promise<boolean | null> {
    if (!this.canManage()) return false;
    const name = draft.name.trim();
    const username = draft.username.trim().toLowerCase();
    if (account.memberId && !this.editMember(account.memberId, draft)) return false;
    if (this.online && username !== account.username && !(await this.api.send('rename', { userId: account.id, username }))) return null;
    this.accounts.update(account.id, { username, ...(account.memberId ? {} : { name }) });
    this.toast.success(`Guardamos los cambios de ${name}.`);
    return true;
  }

  /** The person has to log in again with the new password. */
  async setPassword(user: AccountView, password: string): Promise<void> {
    if (!this.canManage()) return;
    if (!this.online) this.accounts.update(user.account.id, { password: await hashPassword(password) });
    else if (!(await this.api.send('password', { userId: user.account.id, password }))) return;
    const closed = this.closeOthers(user, 'password-changed');
    this.toast.success(`Cambiamos la contraseña de ${user.name}.${closed > 0 ? ' Sus sesiones abiertas se cerraron.' : ''}`);
  }

  setBlocked(user: AccountView, blocked: boolean): void {
    if (!this.canManage() || user.isMe) return;
    this.accounts.update(user.account.id, { blocked });
    if (blocked) this.closeOthers(user, 'blocked');
    this.toast.success(blocked ? `Bloqueamos la cuenta de ${user.name}. No podrá entrar.` : `${user.name} ya puede volver a entrar.`);
  }

  closeSessions(user: AccountView): void {
    if (!this.canManage() || user.isMe) return;
    this.closeOthers(user, 'closed-by-admin');
    this.toast.success(`Cerramos la sesión de ${user.name}.`);
  }

  /** Only the access is deleted: the person stays in the family and their foods are kept. */
  async remove(user: AccountView): Promise<void> {
    if (!this.canManage() || user.isMe) return;
    this.closeOthers(user, 'deleted');
    if (this.online && !(await this.api.send('delete', { userId: user.account.id }))) return;
    this.accounts.remove(user.account.id);
    this.toast.success(`Eliminamos la cuenta de ${user.name}.`);
  }

  private editMember(memberId: string, { name, role }: AccountDraft): boolean {
    if (role === 'administrador' || !this.household.changeRole(memberId, role)) return false;
    this.household.update(memberId, { name: name.trim() });
    return true;
  }

  private closeOthers(user: AccountView, reason: AccessEndReason): number {
    return this.accessLog.endAllOf(user.account.id, reason, this.auth.session()?.id);
  }

  private canManage(): boolean {
    return this.roles.can('users:manage');
  }
}
