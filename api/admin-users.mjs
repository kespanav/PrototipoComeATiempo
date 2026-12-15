// Vercel function: account changes that need the secret key of Supabase (create, rename, change the
// password of someone else, delete). The key only lives in the SUPABASE_SECRET_KEY variable of Vercel.
// Only a signed-in administrator can use it: the token of the request is checked with Supabase.
import { createClient } from '@supabase/supabase-js';

/** Same as src/app/core/utils/account-email.utils.ts: a reserved domain that never receives mail. */
const EMAIL_DOMAIN = 'come-a-tiempo.example.com';
const USERNAME = /^[a-z0-9._-]{3,20}$/;
const ROLES = ['administrador', 'responsable', 'integrante'];
const COLOR = /^#[0-9a-f]{6}$/i;
const MIN_PASSWORD = 8;

const fail = (status, code) => Response.json({ code }, { status });
const ok = () => Response.json({ ok: true });
const text = (value, max) => (typeof value === 'string' ? value.trim().slice(0, max) : '');
const validPassword = (value) => typeof value === 'string' && value.length >= MIN_PASSWORD && value.length <= 72;

/** Error of Supabase Auth → code that the app knows how to explain. */
function authFailure(error) {
  if (error.code === 'email_exists' || error.code === 'user_already_exists') return fail(409, 'taken');
  if (error.code === 'weak_password') return fail(400, 'password');
  console.error(`auth ${error.status}: ${error.code ?? error.message}`);
  return fail(502, 'service');
}

/** Id of the administrator who calls, or null. */
async function administratorId(db, request) {
  const token = request.headers.get('authorization')?.replace(/^Bearer\s+/i, '');
  if (!token) return null;
  const { data } = await db.auth.getUser(token);
  if (!data?.user) return null;
  const { data: account } = await db.from('accounts').select('data').eq('id', data.user.id).maybeSingle();
  return account && !account.data.memberId && !account.data.blocked ? data.user.id : null;
}

async function householdFor(db, memberId) {
  const query = memberId
    ? db.from('household_members').select('household_id').eq('id', memberId).limit(1)
    : db.from('households').select('household_id:id').order('created_at').limit(1);
  const { data, error } = await query;
  if (error) throw error;
  return data[0]?.household_id ?? null;
}

const ACTIONS = {
  async create(db, body) {
    const username = text(body.username, 20).toLowerCase();
    const name = text(body.name, 40);
    const role = ROLES.includes(body.role) ? body.role : null;
    if (!USERNAME.test(username) || name.length < 2 || !role || !validPassword(body.password)) return fail(400, 'data');
    const admin = role === 'administrador';
    const memberId = admin ? '' : text(body.memberId, 60);
    const householdId = admin ? null : await householdFor(db, memberId);
    if (!admin && !householdId) return fail(400, 'data');

    const { data, error } = await db.auth.admin.createUser({
      email: `${username}@${EMAIL_DOMAIN}`,
      password: body.password,
      email_confirm: true,
    });
    if (error) return authFailure(error);
    const userId = data.user.id;
    const person = memberId || `m-${userId.slice(0, 8)}`;
    const avatarColor = COLOR.test(body.avatarColor ?? '') ? body.avatarColor : '#2E9E6B';
    const base = { username, blocked: false, createdAt: new Date().toISOString() };
    const steps = [
      !admin && !memberId ? db.from('household_members').insert({ household_id: householdId, id: person, data: { name, role, avatarColor } }) : null,
      db.from('accounts').insert({ id: userId, household_id: householdId, data: admin ? { ...base, name } : { ...base, memberId: person } }),
    ];
    for (const step of steps.filter(Boolean)) {
      const { error: stepError } = await step;
      if (stepError) {
        await db.auth.admin.deleteUser(userId);
        throw stepError;
      }
    }
    return ok();
  },

  async rename(db, body) {
    const username = text(body.username, 20).toLowerCase();
    if (!USERNAME.test(username) || !body.userId) return fail(400, 'data');
    const { error } = await db.auth.admin.updateUserById(body.userId, { email: `${username}@${EMAIL_DOMAIN}`, email_confirm: true });
    return error ? authFailure(error) : ok();
  },

  async password(db, body) {
    if (!validPassword(body.password) || !body.userId) return fail(400, 'data');
    const { error } = await db.auth.admin.updateUserById(body.userId, { password: body.password });
    return error ? authFailure(error) : ok();
  },

  /** Only the access: the person stays in the family with their foods (accounts goes away by cascade). */
  async delete(db, body, callerId) {
    if (!body.userId || body.userId === callerId) return fail(400, 'data');
    const { error } = await db.auth.admin.deleteUser(body.userId);
    return error ? authFailure(error) : ok();
  },
};

export async function POST(request) {
  const site = request.headers.get('sec-fetch-site');
  if (site && site !== 'same-origin') return fail(403, 'forbidden');
  const url = process.env.SUPABASE_URL?.trim();
  const key = process.env.SUPABASE_SECRET_KEY?.trim();
  if (!url || !key) return fail(503, 'config');

  const db = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
  const callerId = await administratorId(db, request);
  if (!callerId) return fail(403, 'forbidden');
  const body = await request.json().catch(() => null);
  const action = Object.hasOwn(ACTIONS, body?.action) ? ACTIONS[body.action] : null;
  if (!action) return fail(400, 'action');
  try {
    return await action(db, body, callerId);
  } catch (error) {
    // Only the reason goes to the Vercel logs: never passwords nor keys.
    console.error(`${body.action}: ${String(error?.message ?? error).slice(0, 200)}`);
    return fail(502, 'service');
  }
}
