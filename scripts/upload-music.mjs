// Uploads the songs of public/music to the public "music" bucket of Supabase and fills the music_tracks table.
// Run it again after adding or changing songs; it replaces what is there (it does not touch other data).
//
//   $env:SUPABASE_SECRET_KEY = 'sb_secret_...'      (PowerShell; only for this terminal)
//   npm run music:supabase
//
// The secret key is only read from the environment: never write it in a file of the project.
import { createClient } from '@supabase/supabase-js';
import { build } from 'esbuild';
import { readFile } from 'node:fs/promises';
import { basename, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

class Stop extends Error {}
const stop = (message) => {
  throw new Stop(message);
};

async function main() {
  const config = await readFile('src/app/core/config/supabase.config.ts', 'utf8');
  const url = /url: '(https:\/\/[^']+)'/.exec(config)?.[1];
  const key = process.env.SUPABASE_SECRET_KEY?.trim();
  if (!url) stop('Falta la Project URL en src/app/core/config/supabase.config.ts.');
  if (!key) stop('Falta la clave secreta. En PowerShell: $env:SUPABASE_SECRET_KEY = "sb_secret_..." y vuelve a ejecutar el comando.');

  const outfile = resolve('tmp/music-tracks.mjs');
  await build({ entryPoints: ['src/app/core/data/music-tracks.ts'], bundle: true, format: 'esm', platform: 'node', outfile, logLevel: 'error' });
  const { MUSIC_TRACKS } = await import(pathToFileURL(outfile).href);
  const db = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });

  const rows = [];
  for (const [position, { id, url: path, ...track }] of MUSIC_TRACKS.entries()) {
    const file = basename(path);
    const body = await readFile(resolve('public', path));
    const { error } = await db.storage.from('music').upload(file, body, { contentType: 'audio/mpeg', upsert: true, cacheControl: '604800' });
    if (error) stop(`Subir ${file}: ${error.message}. ¿Ejecutaste el SQL que crea el bucket "music"?`);
    const { data } = db.storage.from('music').getPublicUrl(file);
    rows.push({ id, position, data: { ...track, url: data.publicUrl } });
    console.log(`  ✔ ${track.title} (${Math.round(body.length / 1024)} KB)`);
  }
  const { error } = await db.from('music_tracks').upsert(rows);
  if (error) stop(`Guardar la lista de canciones: ${error.message}. ¿Ejecutaste el SQL de la tabla music_tracks?`);
  console.log(`\n✔ Listo: ${rows.length} canciones en Supabase.`);
}

main().catch((error) => {
  console.error(`\n✖ ${error instanceof Stop ? error.message : error}\n`);
  process.exitCode = 1;
});
