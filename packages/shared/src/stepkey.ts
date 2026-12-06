// The stored result of one marked step: what the free self-check compares a student's typed line with.
//
// Format `wizary.pipeline.rubric/1`, written by the content pipeline (scripts/pipeline/wz_pipeline/rubric.py)
// and stored verbatim in `solution_step.check_json` (migration 0005). It is numbers, not algebra: the key is
// the reference result evaluated at fixed sample points, so the Worker checks a typed answer with plain
// arithmetic (equiv.ts), with no CAS and no model call.
//
// Points rule: the free variables (sorted by name, index j) take KEY_POINTS[(k + j) % 3] at sample k.
// An expression without variables has one sample. Values are [real, imaginary].
import * as v from 'valibot';

export const KEY_POINTS = [0.5, 1.3, 2.1] as const;
export const KEY_SCHEMA_ID = 'wizary.pipeline.rubric/1';

export type KeyValue = [number, number];

/** An expression (`expr`) or an equation (`equation`: values of lhs − rhs, matched up to a non-zero factor). */
export interface ExprKey {
  kind: 'expr' | 'equation';
  vars: string[];
  points: Record<string, number>[];
  values: KeyValue[];
  sympy?: string;
  /** Science: the relative difference allowed, because the books round answers (e.g. 0.01 = 1%). */
  tol?: number;
  /** Science: the unit the student writes the number in (e.g. "uF"); shown, not parsed. */
  unit?: string;
}

export type IntervalEnd = number | 'inf' | '-inf';
/** A union of intervals; a single point is lo = hi, both closed. */
export interface IntervalKey {
  kind: 'interval';
  parts: { lo: IntervalEnd; hi: IntervalEnd; lo_open: boolean; hi_open: boolean }[];
  sympy?: string;
}

/** `set`: unordered (the roots of an equation). `tuple`: ordered (a point, a pair of answers). */
export interface ListKey {
  kind: 'set' | 'tuple';
  items: StepKey[];
  sympy?: string;
  unit?: string;
}

/** Prose only: the student ticks the step against the stored solution. */
export interface NoneKey {
  kind: 'none';
  sympy?: string;
  error?: string;
}

export type StepKey = ExprKey | IntervalKey | ListKey | NoneKey;

const num = v.pipe(v.number(), v.finite());
const value = v.tuple([num, num]);
const end = v.union([num, v.literal('inf'), v.literal('-inf')]);

export const StepKeySchema: v.GenericSchema<StepKey> = v.variant('kind', [
  v.object({
    kind: v.picklist(['expr', 'equation']),
    vars: v.array(v.pipe(v.string(), v.regex(/^[A-Za-z][A-Za-z0-9_]*$/))),
    points: v.array(v.record(v.string(), num)),
    values: v.pipe(v.array(value), v.minLength(1)),
    sympy: v.optional(v.string()),
    tol: v.optional(v.pipe(v.number(), v.minValue(0), v.maxValue(0.05))),
    unit: v.optional(v.string()),
  }),
  v.object({
    kind: v.literal('interval'),
    parts: v.pipe(v.array(v.object({ lo: end, hi: end, lo_open: v.boolean(), hi_open: v.boolean() })), v.minLength(1)),
    sympy: v.optional(v.string()),
  }),
  v.object({
    kind: v.picklist(['set', 'tuple']),
    items: v.pipe(v.array(v.lazy(() => StepKeySchema)), v.minLength(1)),
    sympy: v.optional(v.string()),
    unit: v.optional(v.string()),
  }),
  v.object({ kind: v.literal('none'), sympy: v.optional(v.string()), error: v.optional(v.string()) }),
]) as v.GenericSchema<StepKey>;

/** True when a typed answer can be checked by code; false means the step is ticked. */
export function isCheckable(k: StepKey | null | undefined): k is Exclude<StepKey, NoneKey> {
  if (!k || k.kind === 'none') return false;
  if (k.kind === 'set' || k.kind === 'tuple') return k.items.every(isCheckable);
  if (k.kind === 'expr' || k.kind === 'equation') return k.values.length === k.points.length && k.values.length > 0;
  return true;
}

/** Reads `check_json` from the database; anything malformed counts as "no key" (tick instead). */
export function parseStepKey(json: string | null | undefined): StepKey | null {
  if (!json) return null;
  try {
    const r = v.safeParse(StepKeySchema, JSON.parse(json));
    return r.success ? r.output : null;
  } catch {
    return null;
  }
}

/** One multiple-choice question: options shown in order, `correct` is the index of the right one. */
export interface ChoiceSpec {
  options: string[];
  correct: number;
}

export const ChoiceSpecSchema = v.pipe(
  v.object({ options: v.pipe(v.array(v.pipe(v.string(), v.minLength(1), v.maxLength(400))), v.minLength(2), v.maxLength(6)), correct: v.pipe(v.number(), v.integer(), v.minValue(0)) }),
  v.check((c) => c.correct < c.options.length, 'correct must point at an option'),
);

export function parseChoice(json: string | null | undefined): ChoiceSpec | null {
  if (!json) return null;
  try {
    const r = v.safeParse(ChoiceSpecSchema, JSON.parse(json));
    return r.success ? r.output : null;
  } catch {
    return null;
  }
}
