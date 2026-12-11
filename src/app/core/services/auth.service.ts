import { Injectable, computed, inject, signal } from '@angular/core';
import { Session } from '@core/models';
import { LocalStorageService } from './storage/local-storage.service';

const SESSION_KEY = 'session';

/** Simulated session (no password). */
@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly storage = inject(LocalStorageService);
  private readonly state = signal<Session | null>(this.storage.read<Session>(SESSION_KEY));

  readonly session = this.state.asReadonly();
  readonly isLoggedIn = computed(() => this.state() !== null);
  readonly householdName = computed(() => this.state()?.householdName ?? 'Mi hogar');

  login(householdName: string, userName: string): void {
    // TODO(supabase): replace with supabase.auth sign-in (magic link by e-mail).
    const session: Session = { householdName: householdName.trim(), userName: userName.trim(), startedAt: new Date().toISOString() };
    this.state.set(session);
    this.storage.write(SESSION_KEY, session);
  }

  logout(): void {
    this.state.set(null);
    this.storage.remove(SESSION_KEY);
  }
}
