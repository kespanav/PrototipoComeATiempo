/**
 * Public settings of the Supabase project.
 *
 * Both values are meant to live in the browser: the publishable key only
 * allows what the row level security policies of each table allow.
 * NEVER put the secret key (`sb_secret_...`), the `service_role` key or the
 * database password here: they skip every policy.
 */
export const SUPABASE_CONFIG = {
  /** Project URL, e.g. `https://xxxxxxxxxxxx.supabase.co` (Project Settings → Data API). */
  url: '',
  /** Publishable key, starts with `sb_publishable_` (Project Settings → API Keys). */
  publishableKey: 'sb_publishable_1C-c2oLq1NjjONMqBVcyvw_h8zNuXCy',
} as const;

/** Public deployment mode, shared by Angular and the recipe endpoint. */
export const SUPABASE_ENABLED = /^https:\/\/\w+\.supabase\.co$/.test(SUPABASE_CONFIG.url);
