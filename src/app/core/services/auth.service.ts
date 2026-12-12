import { DOCUMENT, Injectable, computed, effect, inject, signal, untracked } from '@angular/core';
import { AccessRecord, LoginResult } from '@core/models';
import { isOpen } from '@core/utils/access.utils';
import { canHashPasswords, hashPassword, matchesPassword } from '@core/utils/password.utils';
import { AccessLogService } from './access-log.service';
import { AccountService } from './account.service';
import { ClockService } from './clock.service';

const SESSION_KEY = 'come-a-tiempo:session-id';

/**
 * Session of this tab. It is valid while its record in the access log is open, so the administrator
 * can close it from another tab. Everything is local: this is a demonstration, not real security.
 */
@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly accounts = inject(AccountService);
  private readonly accessLog = inject(AccessLogService);
  private readonly clock = inject(ClockService);
  private readonly storage = inject(DOCUMENT).defaultView?.sessionStorage;
  private readonly sessionId = signal<string | null>(this.storage?.getItem(SESSION_KEY) ?? null);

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
  readonly closedReason = computed(() => {
    const reason = this.record()?.endReason;
    return reason === 'logout' ? undefined : reason;
  });

  constructor() {
    effect(() => {
      this.clock.now();
      untracked(() => {
        const session = this.session();
        if (session) this.accessLog.touch(session.id);
      });
    });
  }

  // TODO(supabase): replace with supabase.auth.signInWithPassword.
  async login(username: string, password: string): Promise<LoginResult> {
    if (!canHashPasswords()) return 'unsupported';
    const account = this.accounts.findByUsername(username);
    if (!account || !(await matchesPassword(password, account.password))) return 'invalid';
    if (account.blocked) return 'blocked';
    const { id } = this.accessLog.start(account.id, this.accounts.profileOf(account).name);
    this.sessionId.set(id);
    this.storage?.setItem(SESSION_KEY, id);
    return 'ok';
  }

  logout(): void {
    const id = this.sessionId();
    this.sessionId.set(null);
    this.storage?.removeItem(SESSION_KEY);
    if (id) this.accessLog.end(id, 'logout');
  }

  /** Returns false when the current password is wrong. Closes the other sessions of the account. */
  async changeMyPassword(current: string, next: string): Promise<boolean> {
    const account = this.account();
    if (!account || !canHashPasswords() || !(await matchesPassword(current, account.password))) return false;
    this.accounts.update(account.id, { password: await hashPassword(next) });
    this.accessLog.endAllOf(account.id, 'password-changed', this.session()?.id);
    return true;
  }
}
