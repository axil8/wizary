// Server-rendered HTML for the public question pages (Z6). Full pages with no JavaScript:
// maths is rendered by KaTeX to MathML, which browsers draw natively, so a page needs one small
// stylesheet and two font files, all served as static assets from our own origin.
import katex from 'katex';
import { PRODUCT_NAME, ROUND_AR, stageAr, type Branch, type Round, type Stage } from '@wizary/shared';

export function esc(s: string): string {
  return s.replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch]!);
}

const texCache = new Map<string, string>();

function tex(src: string, display: boolean): string {
  const key = `${display ? 'D' : 'I'}${src}`;
  let out = texCache.get(key);
  if (out === undefined) {
    out = katex.renderToString(src, { displayMode: display, throwOnError: false, output: 'mathml', strict: 'ignore', trust: false });
    if (texCache.size > 2000) texCache.clear();
    texCache.set(key, out);
  }
  return out;
}

/**
 * Arabic text with $...$ (inline) and $$...$$ (display) maths, as HTML. Text is escaped and keeps its
 * line breaks; each formula is an LTR isolate so it reads left to right inside a right-to-left sentence.
 * Same split rule as the web app (apps/web/src/lib/math.ts).
 */
export function md(src: string): string {
  const re = /\$\$([\s\S]+?)\$\$|\$([^$\n]+?)\$/g;
  let out = '';
  let last = 0;
  const text = (s: string) => esc(s).replace(/\n/g, '<br>');
  for (let m = re.exec(src); m; m = re.exec(src)) {
    if (m.index > last) out += text(src.slice(last, m.index));
    const display = m[1] !== undefined;
    out += `<span dir="ltr" class="${display ? 'math math-block' : 'math'}">${tex((m[1] ?? m[2] ?? '').trim(), display)}</span>`;
    last = m.index + m[0].length;
  }
  if (last < src.length) out += text(src.slice(last));
  return out;
}

const TEX_PLAIN: Record<string, string> = {
  int: '∫', sqrt: '√', pi: 'π', times: '×', cdot: '·', div: '÷', le: '≤', leq: '≤', ge: '≥', geq: '≥', ne: '≠', neq: '≠',
  infty: '∞', theta: 'θ', alpha: 'α', beta: 'β', pm: '±', to: '→', sin: 'sin', cos: 'cos', tan: 'tan', ln: 'ln', log: 'log', lim: 'lim',
};

/** TeX as readable plain text for meta descriptions: «\int_{1}^{2} (3x^2)\,dx» → «∫_1^2 (3x^2) dx». */
function texPlain(t: string): string {
  return t
    .replace(/\\frac\{([^{}]*)\}\{([^{}]*)\}/g, '($1)/($2)')
    .replace(/\\([a-zA-Z]+)/g, (_m, w: string) => TEX_PLAIN[w] ?? '')
    .replace(/\\[,;:! ]/g, ' ')
    .replace(/[{}]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

/** Plain text for titles and meta descriptions: maths as readable text, whitespace collapsed. */
export function plain(src: string, max = 160): string {
  const s = src.replace(/\$\$?([^$]+?)\$\$?/g, (_m, t: string) => texPlain(t)).replace(/\s+/g, ' ').trim();
  return s.length > max ? `${s.slice(0, max - 1).trimEnd()}…` : s;
}

/** A number as an LTR isolate with tabular figures. English digits only (AGENTS.md). */
export const num = (n: number | string) => `<span class="num">${esc(String(n))}</span>`;

/** Arabic counted noun after a numeral: 1 → one, 2 → two, 3–10 → few, 11+ → many (e.g. درجة، درجتان، درجات، درجة). */
export function counted(n: number, one: string, two: string, few: string, many = one): string {
  if (n === 1) return one;
  if (n === 2) return two;
  return n >= 3 && n <= 10 ? few : many;
}
export const marksAr = (n: number) => counted(n, 'درجة', 'درجتان', 'درجات');
export const stepsAr = (n: number) => counted(n, 'خطوة', 'خطوتان', 'خطوات');

const LEGACY_AR: Record<string, string> = { biology: 'الإحيائي', applied: 'التطبيقي' };

export interface PaperLabel {
  stage: Stage;
  branch: Branch;
  nameAr: string;
  year: number;
  round: Round;
  legacyBranch: string | null;
}

/** «الرياضيات · السادس العلمي» */
export function examLabel(p: { stage: Stage; branch: Branch; nameAr: string }): string {
  return `${p.nameAr} · ${stageAr(p.stage, p.branch)}`;
}

/** «2025 الدور الأول» plus the pre-2023-24 branch where there is one. */
export function paperLabel(p: PaperLabel): string {
  return `${p.year} ${ROUND_AR[p.round]}${p.legacyBranch ? ` (${LEGACY_AR[p.legacyBranch] ?? p.legacyBranch})` : ''}`;
}

export const DISCLAIMER = 'غير رسمي · لا علاقة له بوزارة التربية العراقية. الأسئلة منقولة من أوراق امتحانات منشورة، مع رابط المصدر؛ الحلول وتوزيع الدرجات من إعدادنا على نمط الوزاري.';

export interface PageMeta {
  title: string;
  description: string;
  /** Absolute canonical URL. */
  canonical?: string;
  /** Breadcrumbs, start to end: [label, href]. The last one is the current page (no link). */
  crumbs?: [string, string | null][];
  noindex?: boolean;
}

export function page(meta: PageMeta, body: string): string {
  const crumbs = meta.crumbs?.length
    ? `<nav class="crumbs" aria-label="مسار الصفحة"><ol>${meta.crumbs
        .map(([label, href]) => `<li>${href ? `<a href="${esc(href)}">${esc(label)}</a>` : `<span aria-current="page">${esc(label)}</span>`}</li>`)
        .join('')}</ol></nav>`
    : '';
  return `<!doctype html>
<html lang="ar" dir="rtl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(meta.title)}</title>
<meta name="description" content="${esc(meta.description)}">
${meta.canonical ? `<link rel="canonical" href="${esc(meta.canonical)}">\n` : ''}${meta.noindex ? '<meta name="robots" content="noindex">\n' : ''}<meta name="theme-color" content="#F7F5F1">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="preload" href="/fonts/plex-arabic-400.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/pages.css">
</head>
<body>
<header class="top"><a class="brand" href="/">${esc(PRODUCT_NAME)}</a><a class="top-link" href="/start">افتح التطبيق</a></header>
<main class="sheet">
${crumbs}${body}
</main>
<footer class="foot"><p>${esc(DISCLAIMER)}</p></footer>
</body>
</html>`;
}
