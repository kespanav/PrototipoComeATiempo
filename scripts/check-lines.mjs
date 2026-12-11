// Lists files in src/app that exceed the line limits of the project rules (CLAUDE.md).
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative, sep } from 'node:path';

const ROOT = join(process.cwd(), 'src', 'app');

/** First matching rule wins. */
const RULES = [
  { name: 'Datos semilla', test: (f) => /[\\/]data[\\/]/.test(f), max: 150 },
  { name: 'Rutas', test: (f) => f.endsWith('.routes.ts'), max: 60 },
  { name: 'Componente .ts', test: (f) => f.endsWith('.component.ts'), max: 120 },
  { name: 'Plantilla .html', test: (f) => f.endsWith('.component.html'), max: 100 },
  { name: 'Estilos .scss', test: (f) => f.endsWith('.component.scss'), max: 120 },
  { name: 'Servicio / repositorio', test: (f) => /[\\/]services[\\/]/.test(f), max: 150 },
  { name: 'Modelos, utils, pipes, guards…', test: (f) => f.endsWith('.ts') && !f.endsWith('.spec.ts'), max: 80 },
];

function walk(dir) {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? walk(path) : [path];
  });
}

const problems = [];
for (const file of walk(ROOT)) {
  const rule = RULES.find((r) => r.test(file));
  if (!rule) continue;
  const lines = readFileSync(file, 'utf8').replace(/\n$/, '').split('\n').length;
  if (lines > rule.max) problems.push({ file: relative(process.cwd(), file).split(sep).join('/'), lines, max: rule.max, rule: rule.name });
}

if (problems.length === 0) {
  console.log('✔ Todos los archivos respetan los límites de líneas.');
} else {
  console.log(`✖ ${problems.length} archivo(s) superan el límite:\n`);
  for (const p of problems.sort((a, b) => b.lines - a.lines)) {
    console.log(`  ${p.file}: ${p.lines} líneas (máx. ${p.max}, ${p.rule})`);
  }
  process.exitCode = 1;
}
