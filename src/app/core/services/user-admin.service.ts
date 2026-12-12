import { Injectable, computed, inject } from '@angular/core';
import { AccessEndReason, Account, AccountDraft, AccountView } from '@core/models';
import { accountStatus, isOpen } from '@core/utils/access.utils';
import { hashPassword } from '@core/utils/password.utils';
import { AccessLogService } from './access-log.service';
import { AccountService } from './account.service';
import { AuthService } from './auth.service';
import { ClockService } from './clock.service';
import { HouseholdService } from './household.service';
import { RoleService } from './role.service';
import { ToastService } from './toast.service';

/** What the administrator does with the accounts. Nobody can block, sign out or delete themselves here. */
@Injectable({ providedIn: 'root' })
export class UserAdminService {
  private readonly accounts = inject(AccountService);
  private readonly accessLog = inject(AccessLogService);
  private readonly household = inject(HouseholdService);
  private readonly auth = inject(AuthService);
  private readonly roles = inject(RoleService);
  private readonly clock = inject(ClockService);
  private readonly toast = inject(ToastService);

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

  /** Returns false when the household would be left without anyone in charge. */
  async create(draft: AccountDraft, password: string): Promise<boolean> {
    if (!this.canManage()) return false;
    const hash = await hashPassword(password);
    const base = { username: draft.username.trim().toLowerCase(), password: hash, blocked: false, createdAt: new Date().toISOString() };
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

  /** Returns false when the household would be left without anyone in charge. */
  edit(account: Account, draft: AccountDraft): boolean {
    if (!this.canManage()) return false;
    const name = draft.name.trim();
    if (account.memberId && !this.editMember(account.memberId, draft)) return false;
    this.accounts.update(account.id, { username: draft.username.trim().toLowerCase(), ...(account.memberId ? {} : { name }) });
    this.toast.success(`Guardamos los cambios de ${name}.`);
    return true;
  }

  /** The person has to log in again with the new password. */
  async setPassword(user: AccountView, password: string): Promise<void> {
    if (!this.canManage()) return;
    this.accounts.update(user.account.id, { password: await hashPassword(password) });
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
  remove(user: AccountView): void {
    if (!this.canManage() || user.isMe) return;
    this.closeOthers(user, 'deleted');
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
