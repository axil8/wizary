#!/usr/bin/env node
// Loads a finished pipeline folder (questions.json + rubric.json + report.json + solutions/) into the bank.
//
//   node scripts/pipeline/load.mjs content/pipeline/samples-g9            # into the local dev database
//   node scripts/pipeline/load.mjs content/pipeline --sql /tmp/load.sql   # every folder below, write SQL only
//   node scripts/pipeline/load.mjs <folder> --remote                       # the live database (Zaid's yes first)
//
// What it writes, per question: the question, its steps with marks, each step's checkable result
// (solution_step.check_json, Z5's StepKey) and `accept` line, the three-rung hint ladder (hint_rung),
// the "why this loses marks" notes (step_mistake), the parent link of a generated variant (question_variant,
// from variants.json, Z7), and a pipeline_item row with both solvers' answers,
// what the maths check proved and why it was flagged. Nothing it loads is served until Zaid approves it.
//
// Loading the same folder twice changes nothing: every write is skipped when the item's content hash is
// already stored. When an item's content changes, it goes back to unapproved and is checked again.
import { createHash } from 'node:crypto';
import { existsSync, mkdtempSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const SAMPLE_NOTE = 'نموذج تجريبي بأسلوب الوزاري، كُتب وفُحص آلياً ثم رُوجع قبل النشر. ليس من امتحان سابق.';
const BANNED = ['predicted', 'leaks', 'مرشحات', 'توقعات'];
const INDIC = /[٠-٩۰-۹]/;
const SUBJECT_AR = { biology: 'الأحياء', arabic: 'اللغة العربية', english: 'اللغة الإنكليزية', islamic: 'التربية الإسلامية', social: 'الاجتماعيات', science: 'العلوم' };
const KINDS = { 'wizary.pipeline.questions/1': 'questions', 'wizary.pipeline.rubric/1': 'rubric', 'wizary.pipeline.report/1': 'report' };

/** SQL literal. */
export const lit = (v) => (v === null || v === undefined ? 'NULL' : typeof v === 'number' ? String(v) : `'${String(v).replace(/'/g, "''")}'`);
const readJson = (p) => JSON.parse(readFileSync(p, 'utf8'));
const slug = (s) => String(s).toLowerCase().replace(/[^a-z0-9-]+/g, '-').replace(/^-+|-+$/g, '');

/** The exam subject id (migration 0003) for a pipeline paper. */
export function examSubjectOf(paper) {
  if (paper.exam_subject_id) return paper.exam_subject_id;
  // Grades 10-12 have branches (Z23): g11-sci-physics, g10-lit-history. Grade 12 papers without a branch are scientific.
  if (paper.stage >= 10) return `g${paper.stage}-${paper.branch === 'literary' ? 'lit' : 'sci'}-${paper.subject}`;
  return `g${paper.stage}-${paper.subject}`;
}

/** Reads and checks one pipeline folder. Throws with every problem listed. */
export function readRun(dir) {
  const q = readJson(join(dir, 'questions.json'));
  const rubric = readJson(join(dir, 'rubric.json'));
  const report = readJson(join(dir, 'report.json'));
  const sol = (s) => (existsSync(join(dir, 'solutions', `${s}.json`)) ? readJson(join(dir, 'solutions', `${s}.json`)) : null);
  const errs = [];
  for (const [doc, want] of [[q, 'questions'], [rubric, 'rubric'], [report, 'report']]) {
    if (KINDS[doc.schema] !== want) errs.push(`${want}.json: unknown schema ${doc.schema}`);
  }
  const p = q.paper ?? {};
  if (p.kind === 'past-paper') {
    if (!Number.isInteger(p.year)) errs.push('past-paper: paper.year is required');
    if (![1, 2, 3, 4].includes(p.round)) errs.push('past-paper: paper.round must be 1-4');
    if (!/^https:\/\/\S+$/.test(p.source_url ?? '')) errs.push('past-paper: paper.source_url must be a public https URL');
  } else if (p.kind === 'sample') {
    if (p.year != null || p.round != null) errs.push('sample: a sample never carries a year or round');
  } else errs.push('paper.kind must be past-paper or sample');
  const rub = new Map(rubric.items.map((i) => [i.question_id, i]));
  const rep = new Map(report.items.map((i) => [i.id, i]));
  for (const x of q.questions) {
    if (!rub.has(x.id)) errs.push(`${x.id}: missing from rubric.json`);
    if (!rep.has(x.id)) errs.push(`${x.id}: missing from report.json`);
    const texts = [rub.get(x.id)?.text_md ?? x.text_md, ...(rub.get(x.id)?.choice?.options ?? []), ...(rub.get(x.id)?.steps ?? []).flatMap((s) => [s.text_md, s.accept]), ...(rub.get(x.id)?.hints ?? [])];
    for (const t of texts.filter(Boolean)) {
      if (INDIC.test(t)) errs.push(`${x.id}: Arabic-Indic digits (use 0-9)`);
      for (const w of BANNED) if (t.toLowerCase().includes(w)) errs.push(`${x.id}: banned word ${w}`);
    }
    const steps = rub.get(x.id)?.steps ?? [];
    if (!steps.length) errs.push(`${x.id}: no steps`);
    if (steps.reduce((a, s) => a + s.marks, 0) <= 0) errs.push(`${x.id}: steps carry no marks`);
  }
  if (errs.length) throw new Error(`${dir}:\n  ${[...new Set(errs)].join('\n  ')}`);
  const topics = existsSync(join(dir, 'topics.json')) ? readJson(join(dir, 'topics.json')) : [];
  // Z7: a generated set (scripts/pipeline/variants.py) names each item's parent question and template.
  const variants = existsSync(join(dir, 'variants.json')) ? readJson(join(dir, 'variants.json')).items ?? [] : [];
  return { dir, paper: p, questions: q.questions, rub, rep, topics, variants, solutions: { A: sol('A'), B: sol('B') }, solvers: report.solvers ?? {} };
}

/** Plain Arabic for the pipeline's (English) reasons, for Zaid's review page. */
const REASONS = [
  [/^solver ([AB]) has no solution/, (m) => `الحل ${m[1] === 'A' ? 'الأول' : 'الثاني'} لم يُكتب`],
  [/^A's step marks add to (\d+), the question is worth (\d+)/, (m) => `درجات خطوات الحل الأول مجموعها ${m[1]}، والسؤال من ${m[2]}`],
  [/^the CAS could not compute the answer itself/, () => 'فاحص الرياضيات لم يستطع حساب الجواب بنفسه'],
  [/^([AB])'s final answer does not match the CAS/, (m) => `جواب الحل ${m[1] === 'A' ? 'الأول' : 'الثاني'} يختلف عمّا حسبه فاحص الرياضيات`],
  [/^A and B disagree on the final answer/, () => 'الحلّان يختلفان في الجواب النهائي'],
  [/^A's marked steps \[([\d, ]+)\] have no key/, (m) => `الخطوات ${m[1]} بلا نتيجة يفحصها الطالب بنفسه`],
  [/^(\d+) of ([AB])'s steps fail the CAS check/, (m) => `${m[1]} من خطوات الحل ${m[2] === 'A' ? 'الأول' : 'الثاني'} خاطئة حسب فاحص الرياضيات`],
  [/^(\d+) of A's step checks could not be decided/, (m) => `${m[1]} من خطوات الحل الأول لم يستطع الفاحص الحكم عليها`],
  [/^proof with no machine-checkable step/, () => 'برهان لا يستطيع الفاحص إثبات أي خطوة فيه'],
  [/^a solver marked its own confidence low/, () => 'أحد الحلّين قال إنه غير واثق من جوابه'],
  [/^no machine check for (\w+)/, (m) => `لا يوجد فحص آلي في ${SUBJECT_AR[m[1]] ?? 'هذه المادة'}، لذلك يصلك كل سؤال منها لتراجعه بنفسك`],
  [/^([AB])'s final answer does not match the question writer's key/, (m) => `جواب الحل ${m[1] === 'A' ? 'الأول' : 'الثاني'} يختلف عن جواب كاتب السؤال`],
];
export function reasonAr(en) {
  for (const [re, f] of REASONS) { const m = en.match(re); if (m) return f(m); }
  return en;
}

/** A SymPy answer as a short readable line (shown left-to-right on the review page). */
export function pretty(s) {
  if (s == null) return null;
  return String(s)
    .replace(/Interval\.open\(([^,]+),\s*([^)]+)\)/g, '($1, $2)')
    .replace(/Interval\.Ropen\(([^,]+),\s*([^)]+)\)/g, '[$1, $2)')
    .replace(/Interval\.Lopen\(([^,]+),\s*([^)]+)\)/g, '($1, $2]')
    .replace(/Interval\(([^,]+),\s*([^)]+)\)/g, '[$1, $2]')
    .replace(/-oo\b/g, '−∞').replace(/\boo\b/g, '∞').replace(/\bpi\b/g, 'π')
    .replace(/sqrt\(/g, '√(').replace(/\*\*/g, '^')
    .replace(/(\d)\*(?=[a-zA-Zπ√(])/g, '$1').replace(/\*/g, '·');
}
function finalText(f) {
  if (!f) return null;
  if (f.kind === 'choice' || f.kind === 'text') return [f.value, ...(f.alternates ?? [])].filter(Boolean).join(' / ');
  if (Array.isArray(f.values)) return f.kind === 'tuple' ? `(${f.values.map(pretty).join(', ')})` : `{${f.values.map(pretty).join(', ')}}`;
  if (f.value != null) return pretty(f.value);
  return f.kind === 'proof' ? 'برهان' : f.kind ?? null;
}

/** 'proved' when every machine check of the step held, 'failed' when one failed, else 'unchecked'. */
function stepState(detail) {
  const rs = detail?.results ?? [];
  if (rs.some((r) => r.ok === false)) return 'failed';
  if (rs.length && rs.every((r) => r.ok === true)) return 'proved';
  return 'unchecked';
}

/** Everything Zaid's review page shows for one item. */
export function reviewOf(run, x) {
  const r = run.rep.get(x.id);
  const side = (s) => {
    const steps = run.solutions[s]?.solutions?.[x.id]?.steps ?? [];
    const detail = r.step_detail?.[s] ?? [];
    return {
      model: run.solvers[s]?.model ?? null,
      final: finalText(r.finals?.[s]),
      agreesWithCas: r.agreement?.[`${s}_vs_CAS`]?.ok ?? null,
      agreesWithKey: r.agreement?.[`${s}_vs_KEY`]?.ok ?? null,
      summary: r.steps?.[s] ?? null,
      steps: steps.map((st, i) => ({ textMd: st.text_md, marks: st.marks, state: stepState(detail[i]) })),
    };
  };
  return {
    number: x.number,
    verdict: r.verdict,
    reasons: (r.reasons ?? []).map((en) => ({ en, ar: reasonAr(en) })),
    spotCheck: !!r.sampled_for_review,
    cas: finalText(r.finals?.CAS),
    // humanities: the question writer's hidden answer (no computer proof in these subjects)
    key: finalText(r.finals?.KEY),
    aVsB: r.agreement?.A_vs_B?.ok ?? null,
    A: side('A'),
    B: side('B'),
  };
}

/** The SQL that loads one run. Pure: same folder in, same statements out (except loaded_at). */
export function buildLoad(run, { now = Date.now() } = {}) {
  const p = run.paper;
  const exam = examSubjectOf(p);
  const past = p.kind === 'past-paper';
  const paperId = past ? `${exam}-${p.year}-r${p.round}${p.legacy_branch ? `-${p.legacy_branch}` : ''}` : null;
  const out = [];
  for (const t of run.topics) {
    out.push(`INSERT INTO topic (id, exam_subject_id, chapter_no, chapter_name, name, sort) VALUES (${[t.id, exam, t.chapter_no, t.chapter_name, t.name, t.sort ?? 1].map(lit).join(', ')}) ON CONFLICT (id) DO NOTHING;`);
  }
  if (past) {
    const note = [p.source_note, p.retrieved_at ? `retrieved ${p.retrieved_at}` : null].filter(Boolean).join(' · ');
    out.push(`INSERT INTO paper (id, exam_subject_id, year, round, legacy_branch, source_url, source_note, exam_date, ingested_at) VALUES (${[paperId, exam, p.year, p.round, p.legacy_branch ?? null, p.source_url, note || null, p.exam_date ?? null, now].map(lit).join(', ')}) ON CONFLICT (id) DO UPDATE SET source_url = excluded.source_url, source_note = excluded.source_note, exam_date = excluded.exam_date;`);
  }
  const queue = { unproven: 0, 'spot-check': 0, none: 0 };
  const ids = [];
  for (const x of run.questions) {
    const rb = run.rub.get(x.id);
    const rp = run.rep.get(x.id);
    const id = x.bank_id ?? slug(`${past ? paperId : p.id}-${x.id}`);
    ids.push(id);
    const hash = createHash('sha256').update(JSON.stringify({ paper: p, exam, x, rb, rp, A: run.solutions.A?.solutions?.[x.id] ?? null, B: run.solutions.B?.solutions?.[x.id] ?? null })).digest('hex');
    const why = rp.verdict !== 'verified' ? 'unproven' : rp.sampled_for_review ? 'spot-check' : 'none';
    queue[why]++;
    const Q = lit(id);
    const changed = `NOT EXISTS (SELECT 1 FROM pipeline_item WHERE question_id = ${Q} AND content_hash = ${lit(hash)})`;
    const marks = rb.steps.reduce((a, s) => a + s.marks, 0);
    const hints = (rb.hints ?? []).filter((h) => typeof h === 'string' && h.trim());
    const choice = rb.choice ?? x.choice ?? null;
    const row = [id, paperId, x.number ?? null, x.topic, rb.text_md ?? x.text_md, hints[0] ?? null, marks, x.difficulty ?? 2, past ? 'draft' : 'draft-sample', p.kind, past ? (p.source_note ?? null) : SAMPLE_NOTE, choice ? JSON.stringify(choice) : null, now, now];
    out.push(
      `INSERT INTO question (id, paper_id, number, topic_id, text_md, hint_md, marks, difficulty, status, source_kind, source_note, choice_json, created_at, updated_at) VALUES (${row.map(lit).join(', ')}) ON CONFLICT (id) DO UPDATE SET paper_id = excluded.paper_id, number = excluded.number, topic_id = excluded.topic_id, text_md = excluded.text_md, hint_md = excluded.hint_md, marks = excluded.marks, difficulty = excluded.difficulty, status = excluded.status, source_kind = excluded.source_kind, source_note = excluded.source_note, choice_json = excluded.choice_json, updated_at = excluded.updated_at WHERE ${changed};`,
      // Hidden from this moment: a new item gets a placeholder row, a changed one loses its approval.
      `INSERT INTO pipeline_item (question_id, run_id, run_title, content_hash, verdict, queue_why, review_json, released_at, loaded_at) VALUES (${[id, p.id, p.title ?? p.id, 'loading', rp.verdict === 'verified' ? 'verified' : 'needs-review', why, '{}', null, now].map(lit).join(', ')}) ON CONFLICT (question_id) DO NOTHING;`,
      `UPDATE pipeline_item SET released_at = NULL WHERE question_id = ${Q} AND ${changed};`,
      `DELETE FROM hint_rung WHERE question_id = ${Q} AND ${changed};`,
      `DELETE FROM solution_step WHERE question_id = ${Q} AND ${changed};`,
      `DELETE FROM marking_cache WHERE question_id = ${Q} AND ${changed};`,
    );
    rb.steps.forEach((s, i) => {
      const key = s.key && s.key.kind !== 'none' ? JSON.stringify(s.key) : null;
      out.push(`INSERT INTO solution_step (question_id, ord, text_md, marks, check_json, accept_md) SELECT ${[id, i + 1, s.text_md, s.marks, key, s.accept ?? null].map(lit).join(', ')} WHERE ${changed};`);
    });
    if (hints.length === 3) {
      ['nudge', 'goal', 'step'].forEach((kind, i) => out.push(`INSERT INTO hint_rung (question_id, rung, kind, text_md) SELECT ${[id, i + 1, kind, hints[i]].map(lit).join(', ')} WHERE ${changed};`));
    }
    const sorts = {};
    for (const e of rb.common_errors ?? []) {
      if (!e.error || !e.why || !(e.step >= 1 && e.step <= rb.steps.length)) continue;
      sorts[e.step] = (sorts[e.step] ?? 0) + 1;
      out.push(`INSERT INTO step_mistake (question_id, step_ord, sort, mistake_md, why_md) SELECT ${[id, e.step, sorts[e.step], e.error, e.why].map(lit).join(', ')} WHERE ${changed};`);
    }
    const review = JSON.stringify(reviewOf(run, x));
    out.push(
      `UPDATE pipeline_item SET run_id = ${lit(p.id)}, run_title = ${lit(p.title ?? p.id)}, content_hash = ${lit(hash)}, verdict = ${lit(rp.verdict === 'verified' ? 'verified' : 'needs-review')}, queue_why = ${lit(why)}, review_json = ${lit(review)}, loaded_at = ${now} WHERE question_id = ${Q} AND content_hash != ${lit(hash)};`,
    );
  }
  // Z7: link each generated variant to its parent (similar questions), only where the parent is in the bank.
  const bankId = new Map(run.questions.map((x) => [x.id, x.bank_id ?? slug(`${past ? paperId : p.id}-${x.id}`)]));
  for (const v of run.variants ?? []) {
    if (!v.parent || !bankId.has(v.id)) continue;
    const vid = bankId.get(v.id);
    out.push(
      `INSERT INTO question_variant (question_id, parent_id, template, seed) SELECT ${[vid, v.parent, v.template, v.seed].map(lit).join(', ')} WHERE EXISTS (SELECT 1 FROM question WHERE id = ${lit(v.parent)}) ON CONFLICT (question_id) DO UPDATE SET parent_id = excluded.parent_id, template = excluded.template, seed = excluded.seed;`,
    );
  }
  return { sql: out, summary: { run: p.id, kind: p.kind, exam, paperId, questions: ids.length, ids, queue } };
}

/** A folder with rubric.json is one run; any other folder is searched for runs below it. */
export function findRuns(path) {
  if (existsSync(join(path, 'rubric.json'))) return [path];
  return readdirSync(path).map((f) => join(path, f)).filter((f) => statSync(f).isDirectory()).sort().flatMap(findRuns);
}

function main(argv) {
  const args = argv.slice(2);
  const flag = (f) => { const i = args.indexOf(f); if (i < 0) return undefined; const v = args[i + 1]; args.splice(i, 2); return v; };
  const sqlOut = flag('--sql');
  const remote = args.includes('--remote');
  const paths = args.filter((a) => !a.startsWith('--'));
  if (!paths.length) { console.error('usage: node scripts/pipeline/load.mjs <pipeline folder>... [--sql out.sql | --remote]'); return 2; }
  const now = Date.now();
  const all = [];
  for (const dir of paths.flatMap((p) => findRuns(resolve(p)))) {
    const { sql, summary } = buildLoad(readRun(dir), { now });
    all.push(...sql);
    console.log(`${summary.run} (${summary.kind}, ${summary.exam}): ${summary.questions} questions; Zaid's queue ${summary.queue.unproven} unproven + ${summary.queue['spot-check']} spot checks; ${summary.queue.none} wait for "approve the rest".`);
  }
  const file = sqlOut ?? join(mkdtempSync(join(tmpdir(), 'wz-load-')), 'load.sql');
  writeFileSync(file, all.join('\n') + '\n');
  if (sqlOut) { console.log(`wrote ${all.length} statements to ${file}`); return 0; }
  const root = resolve(fileURLToPath(new URL('../..', import.meta.url)));
  const r = spawnSync('npx', ['wrangler', 'd1', 'execute', 'wizary-db', remote ? '--remote' : '--local', '--file', file, '--yes'], { cwd: join(root, 'apps/api'), stdio: 'inherit' });
  return r.status ?? 1;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) process.exitCode = main(process.argv);
