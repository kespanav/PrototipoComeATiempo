import { AccessRecord, Account, Role } from '@core/models';
import { addDays, atTime } from '@core/utils/date.utils';
import { createMockHousehold } from './mock-household';

/**
 * Password shared by the demo accounts below. It is public on purpose: the data of this prototype is
 * made up and lives in each browser. Remove it (and the demo access of the login) with a real backend.
 */
export const DEMO_PASSWORD = 'TiempoDemo2026';

export function createMockAccounts(): Account[] {
  const createdAt = addDays(new Date(), -30).toISOString();
  const base = { blocked: false, createdAt };
  return [
    {
      ...base, id: 'a-admin', username: 'admin', name: 'Carla Andrade',
      password: { salt: 'eKAi35WIZ24v/zl2W1ZGBQ==', hash: 'Bj9GQjY4FrzqZcPg23jkGJCYwOkuHUUfVGn2i0qidrA=' },
    },
    {
      ...base, id: 'a-maria', username: 'maria', memberId: 'm-maria',
      password: { salt: 'Brii4hEjyvDbR2hkRLWGmg==', hash: 'pkiCGwN8DLCI8BhBtWR3vSoo04Wjg3rlJQRfy4gl5qU=' },
    },
    {
      ...base, id: 'a-luis', username: 'luis', memberId: 'm-luis',
      password: { salt: 'eId1VNDd93DHii2pev+t9g==', hash: 'SIKNGJpRMe3FhpEFTZhErOLyh/Tb4ze1ujnPI9sC3TI=' },
    },
    {
      ...base, id: 'a-ana', username: 'ana', memberId: 'm-ana',
      password: { salt: '4OxPlhy+w0S2LWpLA+Zp2Q==', hash: 'XzNYWyyMyXMyJsuEo1gXRQVskuqtDEpzs5qAbASCTOE=' },
    },
  ];
}

/** Name and role of each demo account, without asking the repositories (empty before the login with Supabase). */
export function demoProfiles(): { username: string; name: string; role: Role }[] {
  const people = new Map(createMockHousehold().map((member) => [member.id, member]));
  return createMockAccounts().map(({ username, memberId, name }) => {
    const member = memberId ? people.get(memberId) : undefined;
    return { username, name: member?.name ?? name ?? username, role: member?.role ?? 'administrador' };
  });
}

/** Past visits, with one session that Ana left open. */
export function createMockAccessLog(now: Date): AccessRecord[] {
  const at = (daysAgo: number, hours: number, minutes: number): string => atTime(addDays(now, -daysAgo), hours, minutes).toISOString();
  return [
    { id: 'v-1', accountId: 'a-maria', userName: 'María Pérez', startedAt: at(3, 8, 5), lastSeenAt: at(3, 8, 32), endedAt: at(3, 8, 32), endReason: 'logout' },
    { id: 'v-2', accountId: 'a-luis', userName: 'Luis Pérez', startedAt: at(2, 18, 40), lastSeenAt: at(2, 19, 10), endedAt: at(2, 19, 10), endReason: 'logout' },
    { id: 'v-3', accountId: 'a-maria', userName: 'María Pérez', startedAt: at(1, 7, 50), lastSeenAt: at(1, 8, 15), endedAt: at(1, 8, 15), endReason: 'logout' },
    { id: 'v-4', accountId: 'a-ana', userName: 'Ana Pérez', startedAt: at(1, 20, 12), lastSeenAt: at(1, 20, 47) },
  ];
}
