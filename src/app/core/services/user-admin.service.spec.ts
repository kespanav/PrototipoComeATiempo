import { TestBed } from '@angular/core/testing';
import { DEMO_PASSWORD } from '@core/data/mock-accounts';
import { AccountView } from '@core/models';
import { AccessLogService } from './access-log.service';
import { AccountService } from './account.service';
import { AuthService } from './auth.service';
import { HouseholdService } from './household.service';
import { RoleService } from './role.service';
import { USE_SUPABASE } from './storage/supabase.service';
import { UserAdminService } from './user-admin.service';

describe('UserAdminService', () => {
  let admin: UserAdminService;
  let auth: AuthService;
  let log: AccessLogService;
  const user = (username: string): AccountView => admin.users().find(({ account }) => account.username === username)!;

  beforeEach(async () => {
    TestBed.configureTestingModule({ providers: [{ provide: USE_SUPABASE, useValue: false }] });
    localStorage.clear();
    sessionStorage.clear();
    auth = TestBed.inject(AuthService);
    admin = TestBed.inject(UserAdminService);
    log = TestBed.inject(AccessLogService);
    await auth.login('admin', DEMO_PASSWORD);
  });

  it('separates the application from the household', async () => {
    const roles = TestBed.inject(RoleService);
    expect([roles.can('users:manage'), roles.can('household:use'), roles.home()]).toEqual([true, false, '/usuarios']);
    await auth.login('maria', DEMO_PASSWORD);
    expect([roles.can('users:manage'), roles.can('household:use'), roles.home()]).toEqual([false, true, '/inicio']);
    auth.logout();
    expect(roles.can('household:use')).toBe(false);
  });

  it('creates an account that can log in, without storing the password', async () => {
    await admin.create({ name: 'Rosa Vera', username: 'Rosa', role: 'integrante', memberId: '' }, 'clave-de-rosa');
    expect(TestBed.inject(HouseholdService).items().some(({ name }) => name === 'Rosa Vera')).toBe(true);
    expect(localStorage.getItem('come-a-tiempo:accounts')).toContain('rosa');
    expect(localStorage.getItem('come-a-tiempo:accounts')).not.toContain('clave-de-rosa');
    expect(await auth.login('rosa', 'otra-clave')).toBe('invalid');
    expect(await auth.login('rosa', 'clave-de-rosa')).toBe('ok');
    expect(auth.profile()).toMatchObject({ name: 'Rosa Vera', role: 'integrante' });
  });

  it('records when people come in and leave', async () => {
    await auth.login('luis', DEMO_PASSWORD);
    const id = auth.session()!.id;
    expect(user('luis').status).toBe('online');
    auth.logout();
    expect(log.getById(id)).toMatchObject({ userName: 'Luis Pérez', endReason: 'logout' });
    expect(auth.closedReason()).toBeUndefined();
  });

  it('closes a forgotten session', () => {
    expect(user('ana').status).toBe('left-open');
    admin.closeSessions(user('ana'));
    expect(user('ana').status).toBe('offline');
    expect(user('ana').lastAccess?.endReason).toBe('closed-by-admin');
  });

  it('blocks an account: it loses its session and cannot come back until it is unblocked', async () => {
    const open = log.start('a-luis', 'Luis Pérez');
    admin.setBlocked(user('luis'), true);
    expect(log.getById(open.id)?.endReason).toBe('blocked');
    expect(await auth.login('luis', DEMO_PASSWORD)).toBe('blocked');
    admin.setBlocked(user('luis'), false);
    expect(await auth.login('luis', DEMO_PASSWORD)).toBe('ok');
  });

  it('changes a password and closes the sessions that used the old one', async () => {
    await admin.setPassword(user('ana'), 'nueva-clave-ana');
    expect(user('ana').openSessions).toBe(0);
    expect(await auth.login('ana', DEMO_PASSWORD)).toBe('invalid');
    expect(await auth.login('ana', 'nueva-clave-ana')).toBe('ok');
  });

  it('does not let administrators lock themselves out, nor other roles manage accounts', async () => {
    admin.setBlocked(user('admin'), true);
    admin.remove(user('admin'));
    expect(user('admin').account.blocked).toBe(false);
    await auth.login('maria', DEMO_PASSWORD);
    admin.remove(user('luis'));
    expect(TestBed.inject(AccountService).findByUsername('luis')).toBeDefined();
  });

  it('keeps someone in charge of the household, and the person when the account is deleted', async () => {
    const { account, name } = user('maria');
    expect(await admin.edit(account, { name, username: 'maria', role: 'integrante', memberId: '' })).toBe(false);
    admin.remove(user('maria'));
    expect(TestBed.inject(HouseholdService).nameOf('m-maria')).toBe('María Pérez');
  });

  it('keeps the data of the version without accounts', () => {
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({ providers: [{ provide: USE_SUPABASE, useValue: false }] });
    const old = [{ id: 'm-maria', name: 'María', role: 'administrador', avatarColor: '#000' }];
    localStorage.setItem('come-a-tiempo:household', JSON.stringify(old));
    expect(TestBed.inject(HouseholdService).items()[0].role).toBe('responsable');
  });
});
