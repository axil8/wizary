// Public question pages (Z6): one server-rendered page per approved past-paper question, an index per
// exam subject, a hub, the sitemap and robots.txt. Full HTML with no JavaScript, for search engines and
// slow phones. Only approved past-paper questions are ever listed or rendered here, whatever SHOW_SAMPLES
// says: samples, drafts, rejected items and pipeline items Zaid has not released are a 404.
// All stored text, no model call.
import { Hono, type Context } from 'hono';
import type { AppEnv } from '../app';
import { PRODUCT_NAME, stageAr, type Branch, type Round, type Stage } from '@wizary/shared';
import { examOpenWhere } from '../lib/bank';
import { esc, examLabel, marksAr, md, num, page, paperLabel, plain, stepsAr } from '../lib/render';

export const publicPages = new Hono<AppEnv>();

/**
 * SQL predicate for what may appear on a public page (aliases q, p). Stricter than the app's
 * visibleWhere: approved, from a real paper, and released by Zaid if it came through the pipeline.
 */
export const PUBLIC_WHERE = `q.status = 'approved' AND q.source_kind = 'past-paper' AND q.paper_id IS NOT NULL AND p.id IS NOT NULL
  AND NOT EXISTS (SELECT 1 FROM pipeline_item pi WHERE pi.question_id = q.id AND pi.released_at IS NULL)
  AND ${examOpenWhere('e')}`;

const FROM = `FROM question q JOIN topic t ON t.id = q.topic_id JOIN exam_subject e ON e.id = t.exam_subject_id
  JOIN paper p ON p.id = q.paper_id`;

interface Row {
  id: string;
  number: string | null;
  text_md: string;
  marks: number;
  updated_at: number;
  chapter_no: number;
  chapter_name: string;
  topic_name: string;
  exam_id: string;
  stage: Stage;
  branch: Branch;
  name_ar: string;
  paper_id: string;
  year: number;
  round: Round;
  legacy_branch: string | null;
  source_url: string;
}

const SELECT = `SELECT q.id, q.number, q.text_md, q.marks, q.updated_at, t.chapter_no, t.chapter_name, t.name AS topic_name,
  e.id AS exam_id, e.stage, e.branch, e.name_ar, p.id AS paper_id, p.year, p.round, p.legacy_branch, p.source_url ${FROM}`;

const label = (r: Row) => ({ stage: r.stage, branch: r.branch, nameAr: r.name_ar, year: r.year, round: r.round, legacyBranch: r.legacy_branch });

/** Question order inside a paper: by the first number printed on it (س3 before س10), then as printed. */
function byNumber(a: Row, b: Row): number {
  const n = (r: Row) => Number(/\d+/.exec(r.number ?? '')?.[0] ?? 9999);
  return n(a) - n(b) || (a.number ?? '').localeCompare(b.number ?? '', 'ar') || a.id.localeCompare(b.id);
}

/** Papers newest first, then questions in printed order. */
function sortRows(rows: Row[]): Row[] {
  return rows.sort((a, b) => b.year - a.year || a.round - b.round || (a.legacy_branch ?? '').localeCompare(b.legacy_branch ?? '') || byNumber(a, b));
}

const qLabel = (r: Row) => (r.number ? `س${r.number.replace(/^س\s*/, '')}` : 'سؤال');

/** «حل س3 الرياضيات السادس العلمي وزاري 2025 الدور الأول» */
export function questionTitle(r: Row): string {
  return `حل ${qLabel(r)} ${r.name_ar} ${stageAr(r.stage, r.branch)} وزاري ${paperLabel(label(r))}`;
}

const origin = (c: Context<AppEnv>) => new URL(c.req.url).origin;

/** Pages change only when Zaid approves or edits, so a short shared cache is safe and keeps the Worker idle. */
function html(c: Context<AppEnv>, body: string, status: 200 | 404 = 200) {
  // No scripts at all; styles and fonts only from our own origin. (Set here, not as middleware: this
  // sub-app is mounted at '/', where a '*' middleware would also run on every /api route.)
  c.header('Content-Security-Policy', "default-src 'none'; style-src 'self'; font-src 'self'; img-src 'self'; connect-src 'self'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'");
  c.header('X-Content-Type-Options', 'nosniff');
  c.header('Referrer-Policy', 'strict-origin-when-cross-origin');
  c.header('Content-Type', 'text/html; charset=utf-8');
  c.header('Cache-Control', status === 200 ? 'public, max-age=300' : 'no-store');
  return c.body(body, status);
}


function notFound(c: Context<AppEnv>) {
  return html(
    c,
    page(
      { title: `الصفحة غير موجودة | ${PRODUCT_NAME}`, description: 'الصفحة غير موجودة.', noindex: true },
      `<h1>هذه الصفحة غير موجودة</h1><p class="lead">ربما نُقل السؤال أو لم يُنشر بعد.</p><p><a class="btn" href="/papers">كل الأسئلة المحلولة</a></p>`,
    ),
    404,
  );
}

async function exams(db: D1Database) {
  const { results } = await db
    .prepare(
      `SELECT e.id, e.stage, e.branch, e.name_ar, COUNT(*) AS n, COUNT(DISTINCT p.id) AS papers, MAX(q.updated_at) AS updated
         ${FROM} WHERE ${PUBLIC_WHERE} GROUP BY e.id ORDER BY e.stage DESC, e.branch DESC, e.sort`,
    )
    .all<{ id: string; stage: Stage; branch: Branch; name_ar: string; n: number; papers: number; updated: number }>();
  return results;
}

/** Hub: every exam subject that has at least one public question. */
publicPages.get('/papers', async (c) => {
  const list = await exams(c.env.DB);
  const body = list.length
    ? `<ul class="cards">${list
        .map(
          (e) => `<li><a class="card" href="/papers/${esc(e.id)}"><span class="card-title">${esc(examLabel({ stage: e.stage, branch: e.branch, nameAr: e.name_ar }))}</span>
<span class="card-meta">الأسئلة المحلولة: ${num(e.n)} · الأوراق: ${num(e.papers)}</span></a></li>`,
        )
        .join('')}</ul>`
    : `<div class="empty"><p>لم ننشر أسئلة محلولة بعد. نراجع كل سؤال قبل نشره، وتظهر هنا أول الأوراق قريباً.</p><p><a class="btn" href="/start">جرّب التطبيق</a></p></div>`;
  return html(
    c,
    page(
      {
        title: `حلول الأسئلة الوزارية خطوة بخطوة | ${PRODUCT_NAME}`,
        description: 'حلول أسئلة الامتحانات الوزارية العراقية السابقة خطوة بخطوة، مع توزيع الدرجات وتلميحات قبل الحل وسبب ضياع كل درجة.',
        canonical: `${origin(c)}/papers`,
      },
      `<h1>حلول الأسئلة الوزارية</h1><p class="lead">أسئلة من أوراق الامتحانات الوزارية السابقة، محلولة خطوة بخطوة مع درجة كل خطوة. جرّب بالتلميحات أولاً، ثم افتح الحل.</p>${body}`,
    ),
  );
});

/** One exam subject: its papers (newest first), each with its questions. */
publicPages.get('/papers/:exam', async (c) => {
  const exam = c.req.param('exam');
  if (!/^[a-z0-9-]{2,40}$/.test(exam)) return notFound(c);
  const { results } = await c.env.DB.prepare(`${SELECT} WHERE e.id = ?1 AND ${PUBLIC_WHERE}`).bind(exam).all<Row>();
  if (!results.length) return notFound(c);
  const rows = sortRows(results);
  const first = rows[0]!;
  const name = examLabel(label(first));
  const nameTitle = `${first.name_ar} ${stageAr(first.stage, first.branch)}`;
  const papers = new Map<string, Row[]>();
  for (const r of rows) papers.set(r.paper_id, [...(papers.get(r.paper_id) ?? []), r]);
  const sections = [...papers.values()]
    .map((qs) => {
      const p = qs[0]!;
      return `<section class="paper"><h2>${esc(paperLabel(label(p)))}</h2>
<p class="source">المصدر: <a href="${esc(p.source_url)}" rel="nofollow noopener" target="_blank">نسخة الورقة المنشورة</a></p>
<ul class="qlist">${qs
        .map(
          (q) => `<li><a href="/solution/${esc(q.id)}"><span class="qnum">${esc(qLabel(q))}</span><span class="qtext">${esc(q.topic_name)}</span><span class="qmarks">${num(q.marks)} ${marksAr(q.marks)}</span></a></li>`,
        )
        .join('')}</ul></section>`;
    })
    .join('');
  return html(
    c,
    page(
      {
        title: `حلول أسئلة ${nameTitle} الوزارية | ${PRODUCT_NAME}`,
        description: `حلول أسئلة ${nameTitle} من الامتحانات الوزارية السابقة خطوة بخطوة مع توزيع الدرجات: ${[...new Set(rows.map((r) => r.year))].join('، ')}.`,
        canonical: `${origin(c)}/papers/${exam}`,
        crumbs: [['حلول الأسئلة الوزارية', '/papers'], [name, null]],
      },
      `<h1>حلول أسئلة ${esc(nameTitle)} الوزارية</h1><p class="lead">الأسئلة المحلولة: ${num(rows.length)}. افتح أي سؤال لترى التلميحات ثم الحل خطوة بخطوة.</p>${sections}`,
    ),
  );
});

const RUNG_AR: Record<number, string> = { 1: 'من أين أبدأ؟', 2: 'ما هدف الخطوة التالية؟', 3: 'الخطوة التالية' };

/** One approved past-paper question: the question, the hint ladder, the worked solution, the self-check link. */
publicPages.get('/solution/:id', async (c) => {
  const id = c.req.param('id');
  if (!/^[A-Za-z0-9_-]{1,80}$/.test(id)) return notFound(c);
  const db = c.env.DB;
  const r = await db.prepare(`${SELECT} WHERE q.id = ?1 AND ${PUBLIC_WHERE}`).bind(id).first<Row>();
  if (!r) return notFound(c);
  const [steps, hints, mistakes, siblings] = await db.batch([
    db.prepare('SELECT ord, text_md, marks FROM solution_step WHERE question_id = ?1 ORDER BY ord').bind(id),
    db.prepare('SELECT rung, text_md FROM hint_rung WHERE question_id = ?1 ORDER BY rung').bind(id),
    db.prepare('SELECT step_ord, mistake_md, why_md FROM step_mistake WHERE question_id = ?1 ORDER BY step_ord, sort').bind(id),
    db.prepare(`${SELECT} WHERE q.paper_id = ?1 AND ${PUBLIC_WHERE}`).bind(r.paper_id),
  ]);
  const stepRows = (steps!.results ?? []) as { ord: number; text_md: string; marks: number }[];
  const hintRows = (hints!.results ?? []) as { rung: number; text_md: string }[];
  const why = new Map<number, { mistake_md: string; why_md: string }[]>();
  for (const m of (mistakes!.results ?? []) as { step_ord: number; mistake_md: string; why_md: string }[]) {
    why.set(m.step_ord, [...(why.get(m.step_ord) ?? []), m]);
  }
  const sibs = sortRows((siblings!.results ?? []) as Row[]);
  const at = sibs.findIndex((s) => s.id === r.id);
  const prev = at > 0 ? sibs[at - 1] : undefined;
  const next = at >= 0 && at < sibs.length - 1 ? sibs[at + 1] : undefined;

  const name = examLabel(label(r));
  const paper = paperLabel(label(r));
  const title = questionTitle(r);

  const hintsHtml = hintRows.length
    ? `<section class="block"><h2>تلميحات قبل الحل</h2><p class="hint-note">افتح تلميحاً واحداً في كل مرة، وحاول بعده على ورقتك.</p>${hintRows
        .map((h) => `<details class="hint"><summary>تلميح ${num(h.rung)} · ${esc(RUNG_AR[h.rung] ?? '')}</summary><div class="hint-body">${md(h.text_md)}</div></details>`)
        .join('')}</section>`
    : '';

  const stepsHtml = stepRows
    .map((s) => {
      const notes = why.get(s.ord) ?? [];
      return `<li class="step"><div class="step-head"><span class="step-n">${num(s.ord)}</span><span class="step-marks">${num(s.marks)} ${marksAr(s.marks)}</span></div>
<div class="step-text">${md(s.text_md)}</div>${
        notes.length
          ? `<div class="why"><p class="why-title">لماذا تضيع درجة هذه الخطوة؟</p><ul>${notes
              .map((n) => `<li><span class="why-mistake">${md(n.mistake_md)}</span><span class="why-reason">${md(n.why_md)}</span></li>`)
              .join('')}</ul></div>`
          : ''
      }</li>`;
    })
    .join('');

  const pager = prev || next
    ? `<nav class="pager" aria-label="أسئلة الورقة نفسها">${prev ? `<a href="/solution/${esc(prev.id)}" rel="prev">السؤال السابق: ${esc(qLabel(prev))}</a>` : '<span></span>'}${
        next ? `<a href="/solution/${esc(next.id)}" rel="next">السؤال التالي: ${esc(qLabel(next))}</a>` : ''
      }</nav>`
    : '';

  const body = `<h1>${esc(title)}</h1>
<section class="question" aria-label="نص السؤال">
<div class="q-head"><span class="q-num">${esc(qLabel(r))}</span><span class="tally">${num(r.marks)}<span class="tally-of"> ${marksAr(r.marks)}</span></span></div>
<div class="q-text">${md(r.text_md)}</div>
<p class="source">المصدر: <a href="${esc(r.source_url)}" rel="nofollow noopener" target="_blank">ورقة ${esc(paper)} المنشورة</a> · ${esc(r.chapter_name)}: ${esc(r.topic_name)}</p>
</section>
${hintsHtml}
<section class="block cta"><h2>حلّها على ورقتك أولاً</h2><p>ثم صحّح حلّك خطوة بخطوة مجاناً: اكتب ناتج كل خطوة، ويخبرك ${esc(PRODUCT_NAME)} أين ضاعت الدرجة.</p><p><a class="btn" href="/q/${esc(r.id)}">صحّح حلّي مجاناً</a></p></section>
<section class="block"><details class="solution"><summary>الحل خطوة بخطوة <span class="sum-meta">(${num(stepRows.length)} ${stepsAr(stepRows.length)} · ${num(r.marks)} ${marksAr(r.marks)})</span></summary>
<ol class="steps">${stepsHtml}</ol>
<p class="split-note">توزيع الدرجات تقريبي على نمط الوزاري، من إعدادنا.</p></details></section>
${pager}`;

  return html(
    c,
    page(
      {
        title: `${title} | ${PRODUCT_NAME}`,
        description: `${plain(r.text_md, 120)} الحل خطوة بخطوة مع توزيع الدرجات.`,
        canonical: `${origin(c)}/solution/${r.id}`,
        crumbs: [['حلول الأسئلة الوزارية', '/papers'], [name, `/papers/${r.exam_id}`], [`${paper} ${qLabel(r)}`, null]],
      },
      body,
    ),
  );
});

/** Every public page, for search engines. Only approved past-paper questions. */
publicPages.get('/sitemap.xml', async (c) => {
  const o = origin(c);
  const list = await exams(c.env.DB);
  const { results } = await c.env.DB.prepare(`SELECT q.id, q.updated_at ${FROM} WHERE ${PUBLIC_WHERE} ORDER BY q.id`).all<{ id: string; updated_at: number }>();
  const day = (ms: number) => new Date(ms).toISOString().slice(0, 10);
  const urls = [
    `<url><loc>${o}/papers</loc>${list.length ? `<lastmod>${day(Math.max(...list.map((e) => e.updated)))}</lastmod>` : ''}</url>`,
    ...list.map((e) => `<url><loc>${o}/papers/${esc(e.id)}</loc><lastmod>${day(e.updated)}</lastmod></url>`),
    ...results.map((q) => `<url><loc>${o}/solution/${esc(q.id)}</loc><lastmod>${day(q.updated_at)}</lastmod></url>`),
  ];
  c.header('Content-Type', 'application/xml; charset=utf-8');
  c.header('Cache-Control', 'public, max-age=3600');
  return c.body(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`);
});

/** Crawl the public pages; keep the app, the API and private links out of the index. */
publicPages.get('/robots.txt', (c) => {
  c.header('Content-Type', 'text/plain; charset=utf-8');
  c.header('Cache-Control', 'public, max-age=86400');
  return c.body(
    `User-agent: *\nAllow: /papers\nAllow: /solution/\nDisallow: /api/\nDisallow: /review\nDisallow: /teacher/\nDisallow: /pin\nDisallow: /settings\n\nSitemap: ${origin(c)}/sitemap.xml\n`,
  );
});

