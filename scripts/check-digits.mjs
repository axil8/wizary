// Fails the build if Arabic-Indic or Persian digits appear in the shipped web bundle
// or in the seed content. Hard rule: English digits (0-9) only, everywhere.
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

const BAD = /[\u0660-\u0669\u06F0-\u06F9\u066B\u066C]/;
const roots = ['apps/web/dist', 'apps/api/migrations', 'apps/api/seed', 'apps/web/src', 'packages/shared/src', 'content/learn'];
const hits = [];

function walk(dir) {
  let entries;
  try { entries = readdirSync(dir); } catch { return; }
  for (const name of entries) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) { walk(p); continue; }
    if (!/\.(html|js|css|json|sql|ts|tsx|md)$/.test(name)) continue;
    const text = readFileSync(p, 'utf8');
    text.split('\n').forEach((line, i) => {
      // The check itself names the ranges as escapes, so it never matches itself.
      if (BAD.test(line)) hits.push(`${p}:${i + 1}`);
    });
  }
}
roots.forEach(walk);
// Banned framing (AGENTS.md): the product never presents anything as predicted or leaked.
const BANNED = /(مرشحات|مرشحة|توقعات|تسريبات|تسريب|predicted questions|leaked)/i;
for (const dir of ['apps/web/src', 'apps/api/seed', 'apps/api/src']) {
  (function scan(d) {
    let entries;
    try { entries = readdirSync(d); } catch { return; }
    for (const name of entries) {
      const p = join(d, name);
      if (statSync(p).isDirectory()) { scan(p); continue; }
      if (!/\.(ts|tsx|mjs|sql)$/.test(name)) continue;
      readFileSync(p, 'utf8').split('\n').forEach((line, i) => { if (BANNED.test(line)) hits.push(`${p}:${i + 1} (banned wording)`); });
    }
  })(dir);
}
if (hits.length) {
  console.error('Arabic-Indic/Persian digits found (English digits only):\n' + hits.join('\n'));
  process.exit(1);
}
console.log('digits check: OK (English digits only)');
