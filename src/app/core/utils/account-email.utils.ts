/**
 * Supabase signs in with an e-mail and the app with a user name: each user name gets an address on
 * a reserved domain that never receives mail, so no message is ever sent.
 */
export const ACCOUNT_EMAIL_DOMAIN = 'come-a-tiempo.example.com';

export function emailOf(username: string): string {
  return `${username.trim().toLowerCase()}@${ACCOUNT_EMAIL_DOMAIN}`;
}
