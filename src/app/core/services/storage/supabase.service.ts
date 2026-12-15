import { Injectable, InjectionToken, inject, signal } from '@angular/core';
import { SupabaseClient, createClient } from '@supabase/supabase-js';
import { SUPABASE_CONFIG } from '@core/config/supabase.config';

/** True when the data lives in Supabase; false keeps the demo in this browser (the tests use false). */
export const USE_SUPABASE = new InjectionToken<boolean>('USE_SUPABASE', {
  providedIn: 'root',
  factory: () => /^https:\/\/\w+\.supabase\.co$/.test(SUPABASE_CONFIG.url),
});

/** Connection to Supabase, created the first time it is needed. */
@Injectable({ providedIn: 'root' })
export class SupabaseService {
  readonly enabled = inject(USE_SUPABASE);
  /** Who is signed in to Supabase. */
  readonly userId = signal<string | null>(null);
  /** Their household; null for the administrator. */
  readonly householdId = signal<string | null>(null);
  private instance?: SupabaseClient;

  /** The session is kept per tab (sessionStorage), like the access log: two tabs can be two people. */
  get client(): SupabaseClient {
    this.instance ??= createClient(SUPABASE_CONFIG.url, SUPABASE_CONFIG.publishableKey, {
      auth: { storage: globalThis.sessionStorage },
    });
    return this.instance;
  }

  /** Proves who is calling the functions of Vercel. */
  async accessToken(): Promise<string | undefined> {
    const { data } = await this.client.auth.getSession();
    return data.session?.access_token;
  }
}
