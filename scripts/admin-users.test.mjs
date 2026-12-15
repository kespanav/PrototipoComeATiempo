// Tests of the account function with a fake Supabase: npm run test:api
import assert from 'node:assert/strict';
import { beforeEach, test } from 'node:test';
import { POST } from '../api/admin-users.mjs';

const ACCOUNTS = {
  'u-admin': { username: 'admin', blocked: false },
  'u-maria': { username: 'maria', memberId: 'm-maria', blocked: false },
};
const post = (body, token = 'u-admin') =>
  POST(new Request('https://app.test/api/admin-users', {
    method: 'POST',
    headers: token ? { authorization: `Bearer ${token}` } : {},
    body: JSON.stringify(body),
  }));

let calls;
let existingEmails;
beforeEach(() => {
  process.env.SUPABASE_URL = 'https://demo.supabase.co';
  process.env.SUPABASE_SECRET_KEY = 'sb_secret_test';
  calls = [];
  existingEmails = new Set(['maria@come-a-tiempo.example.com']);
  globalThis.fetch = async (input, options = {}) => {
    const url = new URL(typeof input === 'string' ? input : input.url);
    const method = options.method ?? 'GET';
    const body = options.body ? JSON.parse(options.body) : undefined;
    const headers = new Headers(options.headers);
    calls.push({ method, path: url.pathname, search: url.search, body });
    if (url.pathname === '/auth/v1/user') {
      const token = headers.get('authorization')?.replace('Bearer ', '');
      return ACCOUNTS[token] ? Response.json({ id: token, aud: 'authenticated' }) : Response.json({ code: 'bad_jwt' }, { status: 401 });
    }
    if (url.pathname === '/auth/v1/admin/users' && method === 'POST') {
      if (existingEmails.has(body.email)) return Response.json({ code: 422, error_code: 'email_exists', msg: 'exists' }, { status: 422 });
      return Response.json({ id: '12345678-new-user', email: body.email });
    }
    if (url.pathname === '/rest/v1/accounts' && method === 'GET') {
      const id = url.searchParams.get('id')?.replace('eq.', '');
      const rows = ACCOUNTS[id] ? [{ data: ACCOUNTS[id] }] : [];
      return headers.get('accept')?.includes('vnd.pgrst.object') ? Response.json(rows[0] ?? null) : Response.json(rows);
    }
    if (url.pathname === '/rest/v1/households') return Response.json([{ household_id: 'h-1' }]);
    if (method === 'POST') return new Response(null, { status: 201 });
    return Response.json([]);
  };
});

test('only works when Vercel has the Supabase settings', async () => {
  delete process.env.SUPABASE_SECRET_KEY;
  const response = await post({ action: 'delete', userId: 'u-maria' });
  assert.equal(response.status, 503);
  assert.deepEqual(await response.json(), { code: 'config' });
});

test('refuses people who are not signed in as administrator', async () => {
  assert.equal((await post({ action: 'delete', userId: 'u-admin' }, '')).status, 403);
  assert.equal((await post({ action: 'delete', userId: 'u-admin' }, 'u-maria')).status, 403);
  assert.equal((await post({ action: 'delete', userId: 'u-admin' }, 'u-nobody')).status, 403);
  assert.ok(!calls.some(({ method }) => method === 'DELETE'));
});

test('creates the person of the family and the account, without keeping the password', async () => {
  const response = await post({ action: 'create', name: 'Rosa Vera', username: 'Rosa', role: 'integrante', memberId: '', password: 'clave-de-rosa', avatarColor: '#3B82F6' });
  assert.equal(response.status, 200);
  const user = calls.find(({ path }) => path === '/auth/v1/admin/users');
  assert.equal(user.body.email, 'rosa@come-a-tiempo.example.com');
  const member = calls.find(({ path, method }) => path === '/rest/v1/household_members' && method === 'POST');
  assert.deepEqual(member.body, { household_id: 'h-1', id: 'm-12345678', data: { name: 'Rosa Vera', role: 'integrante', avatarColor: '#3B82F6' } });
  const account = calls.find(({ path, method }) => path === '/rest/v1/accounts' && method === 'POST');
  assert.equal(account.body.data.memberId, 'm-12345678');
  assert.ok(!JSON.stringify(account.body).includes('clave-de-rosa'));
});

test('explains a taken user name and rejects weak data', async () => {
  const taken = await post({ action: 'create', name: 'María', username: 'maria', role: 'responsable', memberId: '', password: 'una-clave-larga' });
  assert.deepEqual([taken.status, await taken.json()], [409, { code: 'taken' }]);
  const short = await post({ action: 'password', userId: 'u-maria', password: 'corta' });
  assert.equal(short.status, 400);
  const self = await post({ action: 'delete', userId: 'u-admin' });
  assert.equal(self.status, 400);
  const unknown = await post({ action: 'toString' });
  assert.equal(unknown.status, 400);
});
