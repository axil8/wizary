// Content integrity check (AGENTS.md "Content integrity" + English digits), over every content file we ship or load:
// content/pipeline, content/learn, content/factory, the seed and the migrations. Fails the build on any breach.
//  1. No Arabic-Indic or Persian digits.
//  2. No banned framing words (predicted, leaks, مرشحات, توقعات …): the exam map is history with dates.
//  3. A `sample` paper carries no year, round or source; a `past-paper` carries a year, a round and a real public URL.
//  4. Sample items never name an exam year or round («وزاري 2024», «الدور الأول»): samples are never dated.
//  5. Learn method notes cite no book pages until the book edition is confirmed (we never reproduce textbook pages).
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

const BAD_DIGITS = /[٠-٩۰-۹٫٬]/;
const BANNED = /(مرشحات|مرشحة|توقعات|تسريبات|تسريب|\bpredicted\b|\bleak(s|ed)?\b)/i;
const DATED = /(الدور\s+(الأول|الثاني|الثالث|التكميلي)|(وزاري|الوزاري|وزارية|امتحان|ministerial|exam)[^"\n]{0,12}\b(19|20)\d\d\b)/i;
// The Quran text is a verbatim public source; it carries no digits of either kind and is not ours to edit.
const SKIP = [/content\/quran\//, /\/report\.(md|json)$/];

const hits = [];
const files = [];
function walk(dir) {
  let entries;
  try { entries = readdirSync(dir); } catch { return; }
  for (const name of entries) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) { walk(p); continue; }
    if (!/\.(json|md|sql)$/.test(name) || SKIP.some((r) => r.test(p))) continue;
    files.push(p);
  }
}
['content', 'apps/api/seed', 'apps/api/migrations'].forEach(walk);

for (const p of files) {
  readFileSync(p, 'utf8').split('\n').forEach((line, i) => {
    if (BAD_DIGITS.test(line)) hits.push(`${p}:${i + 1} Arabic-Indic/Persian digits (use 0-9)`);
    const b = line.match(BANNED);
    if (b) hits.push(`${p}:${i + 1} banned word «${b[0]}»`);
  });
}

for (const p of files.filter((f) => /content\/pipeline\/.+\/questions\.json$/.test(f))) {
  const d = JSON.parse(readFileSync(p, 'utf8'));
  const paper = d.paper ?? {};
  if (paper.kind === 'sample') {
    for (const k of ['year', 'round', 'source_url']) if (paper[k] != null) hits.push(`${p}: sample paper has ${k} (samples are never dated)`);
    for (const q of d.questions ?? []) {
      const m = JSON.stringify(q).match(DATED);
      if (m) hits.push(`${p}: ${q.id} sample names an exam date «${m[0]}»`);
    }
  } else if (paper.kind === 'past-paper') {
    if (!Number.isInteger(paper.year)) hits.push(`${p}: past paper without a year`);
    if (paper.round == null) hits.push(`${p}: past paper without a round`);
    if (!/^https?:\/\//.test(paper.source_url ?? '')) hits.push(`${p}: past paper without a public source_url`);
  } else {
    hits.push(`${p}: paper.kind must be 'sample' or 'past-paper'`);
  }
}

for (const p of files.filter((f) => /content\/learn\/.+\.json$/.test(f))) {
  const d = JSON.parse(readFileSync(p, 'utf8'));
  const confirmed = new Map((d.books ?? []).map((b) => [b.id, b.confirmed === true]));
  for (const l of d.lessons ?? []) {
    if (l.method?.pages != null && !confirmed.get(l.bookId)) hits.push(`${p}: ${l.topicId} cites book pages but the edition is not confirmed`);
  }
}

if (hits.length) {
  console.error('Content integrity check failed (AGENTS.md):\n' + hits.join('\n'));
  process.exit(1);
}
console.log(`content check: OK (${files.length} files)`);
