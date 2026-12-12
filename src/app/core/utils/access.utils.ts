import { AccessRecord, Account, AccountStatus } from '@core/models';

/** An open session writes "still here" every minute; after this it is considered left open. */
const ONLINE_MS = 3 * 60_000;

export const isOpen = (record: AccessRecord): boolean => record.endedAt === undefined;

export const isOnline = (record: AccessRecord, now: Date): boolean =>
  isOpen(record) && now.getTime() - new Date(record.lastSeenAt).getTime() < ONLINE_MS;

export function accountStatus(account: Account, records: readonly AccessRecord[], now: Date): AccountStatus {
  if (account.blocked) return 'blocked';
  const open = records.filter((record) => record.accountId === account.id && isOpen(record));
  if (open.length === 0) return 'offline';
  return open.some((record) => isOnline(record, now)) ? 'online' : 'left-open';
}

/** "45 min", "2 h 10 min". */
export function formatDuration(from: string, to: string): string {
  const minutes = Math.max(0, Math.round((new Date(to).getTime() - new Date(from).getTime()) / 60_000));
  if (minutes < 1) return '< 1 min';
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  if (hours === 0) return `${rest} min`;
  return rest === 0 ? `${hours} h` : `${hours} h ${rest} min`;
}
