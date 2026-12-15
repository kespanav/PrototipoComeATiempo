// Fills the Supabase project with the demo household (Hogar Pérez), its accounts and its foods.
//
//   $env:SUPABASE_SECRET_KEY = 'sb_secret_...'      (PowerShell; only for this terminal)
//   npm run seed:supabase                          first time
//   npm run seed:supabase -- --reiniciar           erases the households, the demo accounts and the access log first
//
// The secret key is only read from the environment: never write it in a file of the project.
import { createClient } from '@supabase/supabase-js';
import { build } from 'esbuild';
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

/** Ends the script with a message (without process.exit, which crashes Node on Windows with open connections). */
class Stop extends Error {}
const stop = (message) => {
  throw new Stop(message);
};
/** Returns the data of a Supabase answer or stops with its error. */
const check = ({ data, error }, step) => {
  if (error) stop(`${step}: ${error.message}`);
  return data;
};

async function main() {
  const config = await readFile('src/app/core/config/supabase.config.ts', 'utf8');
  const url = /url: '(https:\/\/[^']+)'/.exec(config)?.[1];
  const key = process.env.SUPABASE_SECRET_KEY?.trim();
  if (!url) stop('Falta la Project URL en src/app/core/config/supabase.config.ts.');
  if (!key) stop('Falta la clave secreta. En PowerShell: $env:SUPABASE_SECRET_KEY = "sb_secret_..." y vuelve a ejecutar el comando.');

  const outfile = resolve('tmp/demo-data.mjs');
  await build({ entryPoints: ['scripts/seed/demo-data.ts'], bundle: true, format: 'esm', platform: 'node', outfile, logLevel: 'error' });
  const { createDemoData } = await import(pathToFileURL(outfile).href);
  const demo = createDemoData(new Date());
  const db = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });

  const existing = check(await db.from('households').select('id'), 'Leer hogares');
  if (existing.length > 0 && !process.argv.includes('--reiniciar')) {
    stop('El proyecto ya tiene datos. Para borrarlos y cargar los de ejemplo: npm run seed:supabase -- --reiniciar');
  }

  console.log('Borrando lo anterior…');
  const { users } = check(await db.auth.admin.listUsers({ perPage: 1000 }), 'Leer usuarios');
  for (const user of users.filter(({ email }) => email?.endsWith(`@${demo.emailDomain}`))) {
    check(await db.auth.admin.deleteUser(user.id), `Borrar ${user.email}`);
  }
  check(await db.from('access_log').delete().neq('id', ''), 'Borrar accesos');
  check(await db.from('households').delete().not('id', 'is', null), 'Borrar hogares');

  console.log(`Creando ${demo.householdName}…`);
  const household = check(await db.from('households').insert({ name: demo.householdName }).select('id').single(), 'Crear hogar');
  for (const [table, items] of Object.entries(demo.tables)) {
    const rows = items.map(({ id, ...data }) => ({ household_id: household.id, id, data }));
    check(await db.from(table).insert(rows), `Cargar ${table}`);
  }

  console.log('Creando cuentas…');
  const userIds = new Map();
  for (const { id, username, password: _hash, memberId, ...rest } of demo.accounts) {
    const email = `${username}@${demo.emailDomain}`;
    const { user } = check(await db.auth.admin.createUser({ email, password: demo.password, email_confirm: true }), `Crear ${username}`);
    userIds.set(id, user.id);
    const data = memberId ? { username, memberId, ...rest } : { username, ...rest };
    check(await db.from('accounts').insert({ id: user.id, household_id: memberId ? household.id : null, data }), `Cuenta ${username}`);
  }

  const visits = demo.accessLog.map(({ id, accountId, ...record }) => {
    const userId = userIds.get(accountId);
    return { id, user_id: userId, data: { ...record, accountId: userId } };
  });
  check(await db.from('access_log').insert(visits), 'Cargar accesos');

  console.log(`\n✔ Listo: ${demo.accounts.length} cuentas (${demo.accounts.map(({ username }) => username).join(', ')}).`);
  console.log(`  Todas entran con la contraseña de demostración ${demo.password}.\n`);
}

try {
  await main();
} catch (error) {
  console.error(`\n✖ ${error instanceof Stop ? error.message : `Algo falló: ${error.message}`}\n`);
  process.exitCode = 1;
}
