// Maths equivalence for the free self-check: is the line a student typed the same result as the stored key?
//
// No CAS and no model. The typed line is parsed into a small expression tree, evaluated (complex numbers)
// at the key's sample points, and compared with the stored values (stepkey.ts). Two expressions that agree
// at the sample points are taken as equal: 2(x−3)(x+3) and 2x²−18, √50 and 5√2, ½ and 0.5 all match.
//
// Input is what the maths keypad (or a phone keyboard) produces: + − × ÷ / ^ √ π ( ) , = < > ≤ ≥ ∞ ± ∪,
// implicit multiplication (2x, 3√2, 2(x+1)), Arabic or English digits, and Arabic names:
// س ص ع ن → x y z n; جا جتا ظا ظتا قا قتا → sin cos tan cot sec csc; لو → log (base 10); لط → ln.
// `import type` only, so Node can run this file directly with type stripping (seed/build.mjs does).
import type { ExprKey, IntervalEnd, IntervalKey, KeyValue, ListKey, StepKey } from './stepkey';

const POINTS = [0.5, 1.3, 2.1];
const TOL = 1e-6;

export class ParseError extends Error {}

// ---------- complex numbers ----------
type C = { re: number; im: number };
const c = (re: number, im = 0): C => ({ re, im });
const add = (a: C, b: C) => c(a.re + b.re, a.im + b.im);
const sub = (a: C, b: C) => c(a.re - b.re, a.im - b.im);
const mul = (a: C, b: C) => c(a.re * b.re - a.im * b.im, a.re * b.im + a.im * b.re);
const abs = (a: C) => Math.hypot(a.re, a.im);
function div(a: C, b: C): C {
  const d = b.re * b.re + b.im * b.im;
  if (d === 0) return c(NaN, NaN);
  return c((a.re * b.re + a.im * b.im) / d, (a.im * b.re - a.re * b.im) / d);
}
function clog(a: C): C {
  return c(Math.log(abs(a)), Math.atan2(a.im, a.re));
}
function cexp(a: C): C {
  const m = Math.exp(a.re);
  return c(m * Math.cos(a.im), m * Math.sin(a.im));
}
function cpow(a: C, b: C): C {
  if (b.im === 0 && Number.isInteger(b.re) && Math.abs(b.re) <= 64) {
    let r = c(1);
    for (let i = 0; i < Math.abs(b.re); i++) r = mul(r, a);
    return b.re < 0 ? div(c(1), r) : r;
  }
  if (a.re === 0 && a.im === 0) return b.re > 0 ? c(0) : c(NaN, NaN);
  if (a.im === 0 && a.re > 0 && b.im === 0) return c(Math.pow(a.re, b.re)); // exact on the real line
  return cexp(mul(b, clog(a)));
}
function csqrt(a: C): C {
  if (a.im === 0) return a.re >= 0 ? c(Math.sqrt(a.re)) : c(0, Math.sqrt(-a.re));
  const m = abs(a);
  const re = Math.sqrt((m + a.re) / 2);
  const im = Math.sign(a.im) * Math.sqrt((m - a.re) / 2);
  return c(re, im);
}
const real = (f: (x: number) => number) => (a: C): C => (a.im === 0 ? c(f(a.re)) : c(NaN, NaN));
function factorial(a: C): C {
  if (a.im !== 0 || a.re < 0 || !Number.isInteger(a.re) || a.re > 170) return c(NaN, NaN);
  let r = 1;
  for (let i = 2; i <= a.re; i++) r *= i;
  return c(r);
}
const FUNCS: Record<string, (a: C) => C> = {
  sqrt: csqrt,
  cbrt: real(Math.cbrt),
  sin: real(Math.sin),
  cos: real(Math.cos),
  tan: real(Math.tan),
  cot: real((x) => 1 / Math.tan(x)),
  sec: real((x) => 1 / Math.cos(x)),
  csc: real((x) => 1 / Math.sin(x)),
  ln: clog,
  log: (a) => div(clog(a), c(Math.LN10)),
  exp: cexp,
  abs: (a) => c(abs(a)),
};
const CONSTS: Record<string, number> = { pi: Math.PI, e: Math.E, inf: Infinity, oo: Infinity };
const NAMES = [...Object.keys(FUNCS), ...Object.keys(CONSTS), 'or', 'and'].sort((a, b) => b.length - a.length);

// ---------- normalising and tokens ----------
const ARABIC_WORDS: [RegExp, string][] = [
  [/جتا/g, ' cos '], [/ظتا/g, ' cot '], [/قتا/g, ' csc '], [/جا/g, ' sin '], [/ظا/g, ' tan '], [/قا/g, ' sec '],
  [/لط/g, ' ln '], [/لو/g, ' log '], [/أو|او/g, ' or '], [/و/g, ' and '],
  [/س/g, 'x'], [/ص/g, 'y'], [/ع/g, 'z'], [/ن/g, 'n'],
];

export function normalize(input: string): string {
  // Superscripts first: NFKC would turn x² into x2.
  let s = input.replace(/²/g, '^2').replace(/³/g, '^3').replace(/¹/g, '^1').normalize('NFKC');
  s = s.replace(/[\u0660-\u0669]/g, (d) => String(d.charCodeAt(0) - 0x0660)).replace(/[\u06f0-\u06f9]/g, (d) => String(d.charCodeAt(0) - 0x06f0));
  s = s.replace(/\u066b/g, '.').replace(/[\u060c\u066c]/g, ',');
  s = s.replace(/\u0640/g, '').replace(/[\u064b-\u0652]/g, ''); // tatweel, harakat
  for (const [re, to] of ARABIC_WORDS) s = s.replace(re, to);
  s = s
    .replace(/[×·⋅∙]/g, '*').replace(/÷/g, '/').replace(/[−–—]/g, '-')
    .replace(/²/g, '^2').replace(/³/g, '^3').replace(/π/g, ' pi ').replace(/∞/g, ' inf ')
    .replace(/√/g, ' sqrt ').replace(/∛/g, ' cbrt ').replace(/≤/g, '<=').replace(/≥/g, '>=').replace(/=</g, '<=').replace(/=>/g, '>=')
    .replace(/∪/g, ' or ').replace(/\*\*/g, '^').replace(/\+-|\+\/-/g, '±');
  return s;
}

type Tok = { k: 'num'; v: number } | { k: 'id'; v: string } | { k: 'op'; v: string };

const OPS = ['<=', '>=', '±', '+', '-', '*', '/', '^', '(', ')', '[', ']', '{', '}', '|', ',', '=', '<', '>', '!', '%', '°'];

export function tokenize(src: string): Tok[] {
  const s = normalize(src);
  const out: Tok[] = [];
  let i = 0;
  while (i < s.length) {
    const ch = s[i]!;
    if (/\s/.test(ch)) { i++; continue; }
    if (/[0-9.]/.test(ch)) {
      const m = /^(\d+\.?\d*|\.\d+)/.exec(s.slice(i));
      if (!m) throw new ParseError(`bad number at ${i}`);
      out.push({ k: 'num', v: Number(m[1]) });
      i += m[1]!.length;
      continue;
    }
    if (/[A-Za-z]/.test(ch)) {
      const run = /^[A-Za-z]+/.exec(s.slice(i))![0];
      // A letter run is a known name, or single-letter variables multiplied (xy = x·y).
      let j = 0;
      while (j < run.length) {
        const rest = run.slice(j).toLowerCase();
        const name = NAMES.find((n) => rest.startsWith(n) && (n.length > 1 || n === 'e'));
        if (name) { out.push({ k: 'id', v: name }); j += name.length; }
        else { out.push({ k: 'id', v: run[j]! }); j++; }
      }
      i += run.length;
      continue;
    }
    const op = OPS.find((o) => s.startsWith(o, i));
    if (!op) throw new ParseError(`unexpected "${ch}"`);
    out.push({ k: 'op', v: op });
    i += op.length;
  }
  return out;
}

// ---------- expression tree ----------
export type Node =
  | { t: 'num'; v: number }
  | { t: 'var'; n: string }
  | { t: 'neg'; a: Node }
  | { t: 'bin'; op: '+' | '-' | '*' | '/' | '^'; a: Node; b: Node }
  | { t: 'fn'; f: string; a: Node }
  | { t: 'fact'; a: Node };

const isOp = (t: Tok | undefined, v: string) => !!t && t.k === 'op' && t.v === v;

class Parser {
  i = 0;
  toks: Tok[];
  constructor(toks: Tok[]) {
    this.toks = toks;
  }
  peek() { return this.toks[this.i]; }
  next() { return this.toks[this.i++]; }
  expect(v: string) {
    const t = this.next();
    if (!t || t.k !== 'op' || t.v !== v) throw new ParseError(`expected ${v}`);
  }
  parse(): Node {
    if (this.toks.length === 0) throw new ParseError('empty');
    const n = this.expr();
    if (this.i < this.toks.length) throw new ParseError('trailing input');
    return n;
  }
  expr(): Node {
    let a = this.term();
    for (;;) {
      const t = this.peek();
      if (isOp(t, '+') || isOp(t, '-')) { this.next(); a = { t: 'bin', op: (t as { v: '+' | '-' }).v, a, b: this.term() }; }
      else return a;
    }
  }
  startsAtom(t: Tok | undefined): boolean {
    if (!t) return false;
    if (t.k === 'num') return true;
    if (t.k === 'id') return t.v !== 'or' && t.v !== 'and';
    return t.v === '(';
  }
  term(): Node {
    let a = this.unary();
    for (;;) {
      const t = this.peek();
      if (isOp(t, '*') || isOp(t, '/')) { this.next(); a = { t: 'bin', op: (t as { v: '*' | '/' }).v, a, b: this.unary() }; }
      else if (this.startsAtom(t)) a = { t: 'bin', op: '*', a, b: this.power() }; // implicit: 2x, 3√2, 2(x+1)
      else return a;
    }
  }
  unary(): Node {
    const t = this.peek();
    if (isOp(t, '-')) { this.next(); return { t: 'neg', a: this.unary() }; }
    if (isOp(t, '+')) { this.next(); return this.unary(); }
    return this.power();
  }
  power(): Node {
    const base = this.postfix();
    if (isOp(this.peek(), '^')) { this.next(); return { t: 'bin', op: '^', a: base, b: this.unary() }; }
    return base;
  }
  postfix(): Node {
    let a = this.atom();
    for (;;) {
      const t = this.peek();
      if (isOp(t, '!')) { this.next(); a = { t: 'fact', a }; }
      else if (isOp(t, '%')) { this.next(); a = { t: 'bin', op: '/', a, b: { t: 'num', v: 100 } }; }
      else if (isOp(t, '°')) { this.next(); a = { t: 'bin', op: '*', a, b: { t: 'bin', op: '/', a: { t: 'var', n: 'pi' }, b: { t: 'num', v: 180 } } }; }
      else return a;
    }
  }
  atom(): Node {
    const t = this.next();
    if (!t) throw new ParseError('unexpected end');
    if (t.k === 'num') return { t: 'num', v: t.v };
    if (t.k === 'id') {
      if (t.v in FUNCS) {
        // sin^2(x) is (sin x)^2
        if (isOp(this.peek(), '^')) {
          this.next();
          const e = this.postfix();
          return { t: 'bin', op: '^', a: { t: 'fn', f: t.v, a: this.power() }, b: e };
        }
        return { t: 'fn', f: t.v, a: this.power() };
      }
      if (t.v === 'or' || t.v === 'and') throw new ParseError('unexpected "or"');
      return { t: 'var', n: t.v };
    }
    if (t.v === '(') { const e = this.expr(); this.expect(')'); return e; }
    if (t.v === '|') { const e = this.expr(); this.expect('|'); return { t: 'fn', f: 'abs', a: e }; }
    throw new ParseError(`unexpected "${t.v}"`);
  }
}

export function parseExpr(src: string | Tok[]): Node {
  return new Parser(typeof src === 'string' ? tokenize(src) : src).parse();
}

export function freeVars(n: Node, out = new Set<string>()): Set<string> {
  switch (n.t) {
    case 'var': if (!(n.n in CONSTS)) out.add(n.n); break;
    case 'neg': case 'fn': case 'fact': freeVars(n.a, out); break;
    case 'bin': freeVars(n.a, out); freeVars(n.b, out); break;
  }
  return out;
}

export function evaluate(n: Node, at: Record<string, number>): C {
  switch (n.t) {
    case 'num': return c(n.v);
    case 'var': {
      if (n.n in CONSTS) return c(CONSTS[n.n]!);
      const v = at[n.n];
      return v === undefined ? c(NaN, NaN) : c(v);
    }
    case 'neg': { const a = evaluate(n.a, at); return c(-a.re, -a.im); }
    case 'fact': return factorial(evaluate(n.a, at));
    case 'fn': return FUNCS[n.f]!(evaluate(n.a, at));
    case 'bin': {
      const a = evaluate(n.a, at);
      const b = evaluate(n.b, at);
      if (n.op === '+') return add(a, b);
      if (n.op === '-') return sub(a, b);
      if (n.op === '*') return mul(a, b);
      if (n.op === '/') return div(a, b);
      return cpow(a, b);
    }
  }
}

const finite = (z: C) => Number.isFinite(z.re) && Number.isFinite(z.im);
const near = (a: C, b: C, scale = 1) => finite(a) && finite(b) && abs(sub(a, b)) <= TOL * Math.max(1, scale, abs(b));
const fromKey = (v: KeyValue): C => c(v[0], v[1]);

// ---------- splitting a typed answer ----------
const OPEN = new Set(['(', '[', '{']);
const CLOSE = new Set([')', ']', '}']);

/** Splits tokens at depth 0 wherever `isSep` says so. Bars (|x|) do not nest, so they toggle. */
function splitTop(toks: Tok[], isSep: (t: Tok) => boolean): Tok[][] {
  const parts: Tok[][] = [[]];
  let depth = 0;
  let bar = false;
  for (const t of toks) {
    if (t.k === 'op' && OPEN.has(t.v)) depth++;
    if (t.k === 'op' && CLOSE.has(t.v)) depth--;
    if (t.k === 'op' && t.v === '|') bar = !bar;
    if (depth === 0 && !bar && isSep(t)) parts.push([]);
    else parts[parts.length - 1]!.push(t);
  }
  return parts;
}
const sepList = (t: Tok) => (t.k === 'op' && t.v === ',') || (t.k === 'id' && (t.v === 'or' || t.v === 'and'));
const isRel = (t: Tok) => t.k === 'op' && ['=', '<', '>', '<=', '>='].includes(t.v);

/** Removes one pair of brackets around the whole token list, if they enclose all of it. */
function unwrap(toks: Tok[], pairs: [string, string][]): Tok[] | null {
  const f = toks[0];
  const l = toks[toks.length - 1];
  if (!f || !l || f.k !== 'op' || l.k !== 'op') return null;
  if (!pairs.some(([o, cl]) => f.v === o && l.v === cl)) return null;
  let depth = 0;
  for (let i = 0; i < toks.length; i++) {
    const t = toks[i]!;
    if (t.k === 'op' && OPEN.has(t.v)) depth++;
    if (t.k === 'op' && CLOSE.has(t.v)) depth--;
    if (depth === 0 && i < toks.length - 1) return null;
  }
  return toks.slice(1, -1);
}

/** "x = 3" or "y = 2x + 1" given where a value is expected: keep the right side. */
function dropLabel(toks: Tok[]): Tok[] {
  const sides = splitTop(toks, (t) => t.k === 'op' && t.v === '=');
  if (sides.length !== 2) return toks;
  const lhs = sides[0]!;
  if (lhs.length === 1 && lhs[0]!.k === 'id' && !(lhs[0]!.v in CONSTS) && !(lhs[0]!.v in FUNCS)) return sides[1]!;
  // f(x) = …
  if (lhs.length === 4 && lhs[0]!.k === 'id' && isOp(lhs[1], '(') && lhs[2]!.k === 'id' && isOp(lhs[3], ')')) return sides[1]!;
  return toks;
}

/** "±" in one item → the two items it stands for. */
function expandPm(toks: Tok[]): Tok[][] {
  const i = toks.findIndex((t) => isOp(t, '±'));
  if (i < 0) return [toks];
  const plus = toks.map((t, j) => (j === i ? ({ k: 'op', v: '+' } as Tok) : t));
  const minus = toks.map((t, j) => (j === i ? ({ k: 'op', v: '-' } as Tok) : t));
  return [...expandPm(plus), ...expandPm(minus)];
}

// ---------- matching one key ----------
function valuesAt(n: Node, key: ExprKey): C[] | null {
  // A letter the stored result does not have is fine only if the typed line does not depend on it
  // ((x−3)(x+3)/(x²−9) for 1): try it at every sample value, and every answer must agree.
  const extra = [...freeVars(n)].filter((v) => !key.vars.includes(v)).sort();
  if (extra.length === 0) return key.points.map((p) => evaluate(n, p));
  if (extra.length > 3) return null;
  return key.points.map((p) => {
    let first: C | null = null;
    for (let k = 0; k < POINTS.length; k++) {
      const at = { ...p };
      extra.forEach((v, j) => { at[v] = POINTS[(k + j) % POINTS.length]! + 0.37; });
      const z = evaluate(n, at);
      if (first === null) first = z;
      else if (!near(z, first)) return c(NaN, NaN);
    }
    return first!;
  });
}

function matchExprTokens(toks: Tok[], key: ExprKey): boolean {
  if (key.kind === 'equation') return matchEquation(toks, key);
  const n = parseExpr(dropLabel(toks));
  const vals = valuesAt(n, key);
  if (!vals || vals.length !== key.values.length) return false;
  // Science keys carry `tol`: a rounded answer (3.33 for 10/3) is right within that relative difference.
  if (key.tol) return vals.every((v, i) => { const k = fromKey(key.values[i]!); return finite(v) && abs(sub(v, k)) <= key.tol! * Math.max(abs(k), 1e-300); });
  return vals.every((v, i) => near(v, fromKey(key.values[i]!)));
}

function matchEquation(toks: Tok[], key: ExprKey): boolean {
  const sides = splitTop(toks, (t) => isOp(t, '='));
  if (sides.length > 2) return false;
  if (sides.length === 1 && key.vars.length === 1 && !matchEquationNode(parseExpr(sides[0]!), key)) {
    // "5" typed where "x = 5" is stored
    return matchEquationNode({ t: 'bin', op: '-', a: { t: 'var', n: key.vars[0]! }, b: parseExpr(sides[0]!) }, key);
  }
  const lhs = parseExpr(sides[0]!);
  const n: Node = sides.length === 2 ? { t: 'bin', op: '-', a: lhs, b: parseExpr(sides[1]!) } : lhs; // "… = 0" may be left out
  return matchEquationNode(n, key);
}

function matchEquationNode(n: Node, key: ExprKey): boolean {
  const s = valuesAt(n, key);
  if (!s || s.length !== key.values.length || !s.every(finite)) return false;
  const k = key.values.map(fromKey);
  // Same equation ⇔ lhs − rhs is a constant non-zero multiple of the key's (9x²+25y²=225 ~ x²/25+y²/9=1).
  let m = 0;
  for (let i = 1; i < k.length; i++) if (abs(k[i]!) > abs(k[m]!)) m = i;
  if (abs(k[m]!) < 1e-12) return s.every((z) => abs(z) < TOL);
  const r = div(s[m]!, k[m]!);
  if (abs(r) < 1e-9) return false;
  return s.every((z, i) => near(z, mul(r, k[i]!), abs(z)));
}

function matchList(toks: Tok[], key: ListKey): boolean {
  // "{1, 2}", "(2, 3)" and "2, 3" all list their items; "(1, 2)" may also be one point of a set of points.
  const unwrapped = unwrap(toks, [['{', '}'], ['(', ')'], ['[', ']']]);
  return (unwrapped !== null && matchItems(unwrapped, key)) || matchItems(toks, key);
}

function matchItems(inner: Tok[], key: ListKey): boolean {
  let items = splitTop(inner, sepList).filter((p) => p.length > 0);
  if (key.kind === 'set') items = items.flatMap((p) => expandPm(dropLabel(p)));
  else items = items.map(dropLabel);
  if (items.length !== key.items.length) return false;
  if (key.kind === 'tuple') return items.every((p, i) => safeMatch(p, key.items[i]!));
  // Unordered: find a one-to-one pairing (sets are small).
  const used = new Array<boolean>(items.length).fill(false);
  const ok = key.items.map((k) => items.map((p) => safeMatch(p, k)));
  const assign = (ki: number): boolean => {
    if (ki === key.items.length) return true;
    for (let j = 0; j < items.length; j++) {
      if (!used[j] && ok[ki]![j]) {
        used[j] = true;
        if (assign(ki + 1)) return true;
        used[j] = false;
      }
    }
    return false;
  };
  return assign(0);
}

type Part = { lo: number; hi: number; loOpen: boolean; hiOpen: boolean };

function realValue(toks: Tok[]): number {
  const z = evaluate(parseExpr(toks), {});
  if (Number.isNaN(z.re) || Math.abs(z.im) > TOL) throw new ParseError('not a real number');
  return z.re;
}

/** "x > 3", "-2 <= x < 3", "x = 4", "(2, 5]", "[-2, inf)". */
function parsePart(toks: Tok[]): Part[] {
  const f = toks[0];
  const l = toks[toks.length - 1];
  if (f && l && f.k === 'op' && l.k === 'op' && (f.v === '(' || f.v === '[') && (l.v === ')' || l.v === ']')) {
    const inner = splitTop(toks.slice(1, -1), (t) => isOp(t, ','));
    if (inner.length === 2) {
      return [{ lo: realValue(inner[0]!), hi: realValue(inner[1]!), loOpen: f.v === '(', hiOpen: l.v === ')' }];
    }
  }
  const pieces: Tok[][] = [[]];
  const rels: string[] = [];
  for (const t of toks) {
    if (isRel(t)) { rels.push((t as { v: string }).v); pieces.push([]); }
    else pieces[pieces.length - 1]!.push(t);
  }
  if (rels.length === 0) {
    // A bare set of points: {1, 2}
    const items = splitTop(unwrap(toks, [['{', '}']]) ?? toks, sepList).filter((p) => p.length);
    return items.map((p) => { const v = realValue(p); return { lo: v, hi: v, loOpen: false, hiOpen: false }; });
  }
  if (rels.length === 1) return [solveLinear(pieces[0]!, rels[0]!, pieces[1]!)];
  if (rels.length === 2) {
    const a = solveLinear(pieces[0]!, rels[0]!, pieces[1]!);
    const b = solveLinear(pieces[1]!, rels[1]!, pieces[2]!);
    const lo = a.lo > b.lo || (a.lo === b.lo && a.loOpen) ? a : b;
    const hi = a.hi < b.hi || (a.hi === b.hi && a.hiOpen) ? a : b;
    if (lo.lo > hi.hi) throw new ParseError('empty interval');
    return [{ lo: lo.lo, loOpen: lo.loOpen, hi: hi.hi, hiOpen: hi.hiOpen }];
  }
  throw new ParseError('could not read the interval');
}

/** One linear relation in one variable ("x > 3", "-2x < 8", "4 <= 2x"), solved to an interval. */
function solveLinear(a: Tok[], rel: string, b: Tok[]): Part {
  const h: Node = { t: 'bin', op: '-', a: parseExpr(a), b: parseExpr(b) };
  const vars = [...freeVars(h)];
  if (vars.length !== 1) throw new ParseError('an inequality needs one variable');
  const at = (x: number) => evaluate(h, { [vars[0]!]: x });
  const h0 = at(0), h1 = at(1), h2 = at(2);
  if (![h0, h1, h2].every((z) => finite(z) && Math.abs(z.im) < TOL)) throw new ParseError('not a real relation');
  const slope = h1.re - h0.re;
  if (Math.abs(slope) < 1e-12 || Math.abs(h2.re - h1.re - slope) > TOL * Math.max(1, Math.abs(slope))) throw new ParseError('only linear inequalities');
  const x0 = -h0.re / slope;
  if (rel === '=') return { lo: x0, hi: x0, loOpen: false, hiOpen: false };
  // h(x) rel 0 with h increasing ⇔ x rel x0; decreasing flips it.
  const greater = (rel === '>' || rel === '>=') === slope > 0;
  const strict = rel === '>' || rel === '<';
  return greater ? { lo: x0, hi: Infinity, loOpen: strict, hiOpen: true } : { lo: -Infinity, hi: x0, loOpen: true, hiOpen: strict };
}

const endOf = (e: IntervalEnd) => (e === 'inf' ? Infinity : e === '-inf' ? -Infinity : e);
const sameEnd = (a: number, b: number) => (Number.isFinite(a) || Number.isFinite(b) ? Math.abs(a - b) <= TOL * Math.max(1, Math.abs(b)) : a === b);

function matchInterval(toks: Tok[], key: IntervalKey): boolean {
  const parts = splitTop(toks, (t) => t.k === 'id' && t.v === 'or').filter((p) => p.length).flatMap(parsePart);
  const want = key.parts.map((p) => ({ lo: endOf(p.lo), hi: endOf(p.hi), loOpen: p.lo_open, hiOpen: p.hi_open }));
  if (parts.length !== want.length) return false;
  const sort = (xs: Part[]) => [...xs].sort((a, b) => a.lo - b.lo || a.hi - b.hi);
  const a = sort(parts);
  const b = sort(want);
  // An infinite end is always open, however it was typed.
  const open = (v: number, o: boolean) => o || !Number.isFinite(v);
  return a.every((p, i) => {
    const q = b[i]!;
    return sameEnd(p.lo, q.lo) && sameEnd(p.hi, q.hi) && open(p.lo, p.loOpen) === open(q.lo, q.loOpen) && open(p.hi, p.hiOpen) === open(q.hi, q.hiOpen);
  });
}

function matchTokens(toks: Tok[], key: StepKey): boolean {
  switch (key.kind) {
    case 'expr':
    case 'equation': return matchExprTokens(toks, key);
    case 'set':
    case 'tuple': return matchList(toks, key);
    case 'interval': return matchInterval(toks, key);
    case 'none': return false;
  }
}

function safeMatch(toks: Tok[], key: StepKey): boolean {
  try {
    return matchTokens(toks, key);
  } catch {
    return false;
  }
}

export type MatchVerdict = 'match' | 'wrong' | 'unreadable';

/** Checks one typed line against one stored key. `unreadable` = the line is not maths we can read. */
export function checkAnswer(input: string, key: StepKey): MatchVerdict {
  const plain = stripScienceUnit(stripUnit(input), key);
  const v = checkOnce(plain, key);
  // "55°" where the stored angle is 55: the degree sign is a label here, not a conversion.
  if (v !== 'match' && plain.includes('°') && checkOnce(plain.replace(/°/g, ''), key) === 'match') return 'match';
  return v;
}

/** A unit at the end of a typed result ("10 سم", "90π cm³", "5 وحدات") is a label, not maths. */
function stripUnit(s: string): string {
  return s.replace(/\s*(سم|ملم|كم|متر|م|وحدات|وحدة|درجة|درجات|cm|mm|km)\s*(\^?[23²³])?\s*$/u, '');
}

/** Science keys name their unit ("uF"): "48 μC" or "48 uC" typed where 48 is stored reads as 48. */
function stripScienceUnit(s: string, key: StepKey): string {
  const unit = 'unit' in key ? key.unit : undefined;
  if (!unit) return s;
  const esc = (u: string) => u.replace(/[.*+?^${}()|[\]\\/]/g, '\\$&');
  const forms = new Set([unit, unit.replace(/^u/, 'μ'), unit.replace(/^u/, 'µ'), unit.replace(/ohm/g, 'Ω'), unit.replace(/\*/g, '')]);
  const re = new RegExp(`\\s*(${[...forms].map(esc).join('|')})\\s*$`, 'u');
  return s.replace(re, '');
}

function checkOnce(input: string, key: StepKey): MatchVerdict {
  let toks: Tok[];
  try {
    toks = tokenize(input);
  } catch {
    return 'unreadable';
  }
  if (toks.length === 0) return 'unreadable';
  try {
    return matchTokens(toks, key) ? 'match' : 'wrong';
  } catch (e) {
    return e instanceof ParseError ? 'unreadable' : 'wrong';
  }
}

export const isEquivalent = (input: string, key: StepKey) => checkAnswer(input, key) === 'match';

// ---------- building keys (seed content and tests) ----------
function fingerprint(n: Node, kind: 'expr' | 'equation'): ExprKey {
  const vars = [...freeVars(n)].sort();
  const points: Record<string, number>[] = [];
  const values: KeyValue[] = [];
  for (let k = 0; k < (vars.length ? POINTS.length : 1); k++) {
    const pt: Record<string, number> = {};
    vars.forEach((v, j) => { pt[v] = POINTS[(k + j) % POINTS.length]!; });
    const z = evaluate(n, pt);
    if (!finite(z)) continue;
    points.push(pt);
    values.push([round10(z.re), round10(z.im)]);
  }
  return { kind, vars, points, values };
}
const round10 = (x: number) => Math.round(x * 1e10) / 1e10 || 0;

/**
 * Builds a key from a reference answer written like a student would type it, with the same points rule
 * as the pipeline. Used for hand-written sample content; the pipeline builds keys for real papers.
 */
export function keyFrom(src: string, kind: 'expr' | 'equation' | 'set' | 'tuple' | 'interval' = 'expr'): StepKey {
  const toks = tokenize(src);
  if (kind === 'expr') return fingerprint(parseExpr(dropLabel(toks)), 'expr');
  if (kind === 'equation') {
    const sides = splitTop(toks, (t) => isOp(t, '='));
    if (sides.length !== 2) throw new ParseError('an equation needs one "="');
    return fingerprint({ t: 'bin', op: '-', a: parseExpr(sides[0]!), b: parseExpr(sides[1]!) }, 'equation');
  }
  if (kind === 'interval') {
    const parts = splitTop(toks, (t) => t.k === 'id' && t.v === 'or').filter((p) => p.length).flatMap(parsePart);
    const end = (v: number): IntervalEnd => (v === Infinity ? 'inf' : v === -Infinity ? '-inf' : round10(v));
    return { kind: 'interval', parts: parts.map((p) => ({ lo: end(p.lo), hi: end(p.hi), lo_open: p.loOpen, hi_open: p.hiOpen })) };
  }
  const inner = unwrap(toks, [['{', '}'], ['(', ')'], ['[', ']']]) ?? toks;
  let items = splitTop(inner, sepList).filter((p) => p.length);
  if (kind === 'set') items = items.flatMap((p) => expandPm(dropLabel(p)));
  else items = items.map(dropLabel);
  return {
    kind,
    items: items.map((p) => {
      const pair = unwrap(p, [['(', ')']]);
      if (pair && splitTop(pair, sepList).length > 1) return keyFrom(tokensToText(pair), 'tuple');
      return fingerprint(parseExpr(p), 'expr');
    }),
  };
}

function tokensToText(toks: Tok[]): string {
  return toks.map((t) => (t.k === 'num' ? String(t.v) : t.v)).join(' ');
}
