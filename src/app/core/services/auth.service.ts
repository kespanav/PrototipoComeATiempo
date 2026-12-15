import { DOCUMENT, Injectable, Injector, computed, effect, inject, signal, untracked } from '@angular/core';
import { AccessEndReason, AccessRecord, Account, LoginResult } from '@core/models';
import { isOpen } from '@core/utils/access.utils';
import { emailOf } from '@core/utils/account-email.utils';
import { canHashPasswords, hashPassword, matchesPassword } from '@core/utils/password.utils';
import { AccessLogService } from './access-log.service';
import { AccountService } from './account.service';
import { ClockService } from './clock.service';
import { DataSyncService } from './data-sync.service';
import { SupabaseService } from './storage/supabase.service';

const SESSION_KEY = 'come-a-tiempo:session-id';

/**
 * Session of this tab. It is valid while its record in the access log is open, so the administrator
 * can close it from another tab or device. Without Supabase everything is local (a demonstration);
 * with it, the password is checked by Supabase Auth and the data comes from its tables.
 */
@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly accounts = inject(AccountService);
  private readonly accessLog = inject(AccessLogService);
  private readonly clock = inject(ClockService);
  private readonly supabase = inject(SupabaseService);
  private readonly injector = inject(Injector);
  private readonly storage = inject(DOCUMENT).defaultView?.sessionStorage;
  private readonly sessionId = signal<string | null>(this.storage?.getItem(SESSION_KEY) ?? null);
  private readonly closed = signal<Exclude<AccessEndReason, 'logout'> | undefined>(undefined);

  private readonly record = computed<AccessRecord | undefined>(() => this.accessLog.items().find(({ id }) => id === this.sessionId()));
  readonly session = computed(() => {
    const record = this.record();
    return record && isOpen(record) ? record : undefined;
  });
  readonly account = computed(() => {
    const session = this.session();
    const account = session && this.accounts.items().find(({ id }) => id === session.accountId);
    return account && !account.blocked ? account : undefined;
  });
  readonly profile = computed(() => {
    const account = this.account();
    return account ? this.accounts.profileOf(account) : undefined;
  });
  readonly isLoggedIn = computed(() => this.account() !== undefined);
  /** Why the app closed the session of this tab; undefined when the person left by themselves. */
  readonly closedReason = this.closed.asReadonly();

  constructor() {
    effect(() => {
      this.clock.now();
      untracked(() => {
        const session = this.session();
        if (session) this.accessLog.touch(session.id);
      });
    });
    effect(() => {
      const reason = this.record()?.endReason;
      if (!reason || reason === 'logout') return;
      untracked(() => this.closed.set(reason));
      if (this.supabase.enabled) void untracked(() => this.leaveSupabase());
    });
  }

  /** With Supabase: after a reload, comes back to the session that this tab had open. */
  async restore(): Promise<void> {
    if (!this.supabase.enabled || !this.sessionId()) return;
    const { data } = await this.supabase.client.auth.getSession();
    if (!data.session) return this.forget();
    await this.sync().connect(data.session.user.id).catch(() => undefined);
  }

  async login(username: string, password: string): Promise<LoginResult> {
    if (this.supabase.enabled) return this.loginWithSupabase(username, password);
    if (!canHashPasswords()) return 'unsupported';
    const account = this.accounts.findByUsername(username);
    if (!account?.password || !(await matchesPassword(password, account.password))) return 'invalid';
    if (account.blocked) return 'blocked';
    this.open(account);
    return 'ok';
  }

  logout(): void {
    const id = this.sessionId();
    this.forget();
    if (id) this.accessLog.end(id, 'logout');
    if (this.supabase.enabled) void this.leaveSupabase();
  }

  /** Returns false when the current password is wrong. Closes the other sessions of the account. */
  async changeMyPassword(current: string, next: string): Promise<boolean> {
    const account = this.account();
    if (!account || !(await this.setOwnPassword(account, current, next))) return false;
    this.accessLog.endAllOf(account.id, 'password-changed', this.session()?.id);
    return true;
  }

  private async loginWithSupabase(username: string, password: string): Promise<LoginResult> {
    const auth = this.supabase.client.auth;
    const { data, error } = await auth.signInWithPassword({ email: emailOf(username), password });
    if (error) return error.status === 400 ? 'invalid' : 'offline';
    try {
      await this.sync().connect(data.user.id);
    } catch {
      await this.leaveSupabase();
      return 'offline';
    }
    const account = this.accounts.getById(data.user.id);
    if (!account || account.blocked) {
      await this.leaveSupabase();
      return account ? 'blocked' : 'invalid';
    }
    this.open(account);
    return 'ok';
  }

  private async setOwnPassword(account: Account, current: string, next: string): Promise<boolean> {
    if (this.supabase.enabled) {
      const auth = this.supabase.client.auth;
      const { error } = await auth.signInWithPassword({ email: emailOf(account.username), password: current });
      return !error && !(await auth.updateUser({ password: next })).error;
    }
    if (!account.password || !canHashPasswords() || !(await matchesPassword(current, account.password))) return false;
    this.accounts.update(account.id, { password: await hashPassword(next) });
    return true;
  }

  private open(account: Account): void {
    const { id } = this.accessLog.start(account.id, this.accounts.profileOf(account).name);
    this.closed.set(undefined);
    this.sessionId.set(id);
    this.storage?.setItem(SESSION_KEY, id);
  }

  private forget(): void {
    this.sessionId.set(null);
    this.storage?.removeItem(SESSION_KEY);
  }

  /** Sends what is pending, signs out of Supabase and clears the data of the screen. */
  private async leaveSupabase(): Promise<void> {
    await this.accessLog.saved();
    await this.supabase.client.auth.signOut({ scope: 'local' }).catch(() => undefined);
    this.sync().disconnect();
  }

  /** Taken when needed: the repositories it connects depend on services that need this one. */
  private sync(): DataSyncService {
    return this.injector.get(DataSyncService);
  }
}
