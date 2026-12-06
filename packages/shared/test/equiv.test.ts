// The free self-check's maths equivalence: equivalent forms accepted, wrong ones refused.
import { describe, expect, it } from 'vitest';
import { checkAnswer, isCheckable, keyFrom, parseStepKey, type StepKey } from '../src';

type Kind = 'expr' | 'equation' | 'set' | 'tuple' | 'interval';
// [what the student types, the stored reference, kind]
const SAME: [string, string, Kind][] = [
  // fractions and decimals
  ['1/2', '0.5', 'expr'], ['2/4', '1/2', 'expr'], ['0.25', '1/4', 'expr'], ['3/4', '0.75', 'expr'], ['-3/6', '-1/2', 'expr'],
  ['6/3', '2', 'expr'], ['1.5', '3/2', 'expr'], ['(1/2)+(1/3)', '5/6', 'expr'], ['7/2', '3.5', 'expr'], ['2 1/2*0+5/2', '2.5', 'expr'],
  ['10/4', '5/2', 'expr'], ['-0.2', '-1/5', 'expr'], ['1/(2/3)', '3/2', 'expr'], ['(2/3)/(4/9)', '3/2', 'expr'], ['.5', '1/2', 'expr'],
  ['25%', '1/4', 'expr'], ['50%', '0.5', 'expr'], ['12/8', '3/2', 'expr'], ['-(1/4)', '-0.25', 'expr'], ['9/12', '3/4', 'expr'],
  // roots
  ['√50', '5√2', 'expr'], ['5√2', 'sqrt(50)', 'expr'], ['√8', '2√2', 'expr'], ['3√8', '6√2', 'expr'], ['√18', '3√2', 'expr'],
  ['2√5+2√2', '6/(√5-√2)', 'expr'], ['√12', '2√3', 'expr'], ['√(4*3)', '2√3', 'expr'], ['√2/2', '1/√2', 'expr'], ['8√2', '√128', 'expr'],
  ['√9', '3', 'expr'], ['∛27', '3', 'expr'], ['√3*√3', '3', 'expr'], ['√75', '5√3', 'expr'], ['√(1/4)', '1/2', 'expr'],
  ['2^(1/2)', '√2', 'expr'], ['4^0.5', '2', 'expr'], ['√2 × √8', '4', 'expr'], ['(√5)^2-(√2)^2', '3', 'expr'], ['3√2+5√2', '8√2', 'expr'],
  // factored and expanded forms
  ['2(x-3)(x+3)', '2x^2-18', 'expr'], ['2x^2-18', '2(x-3)(x+3)', 'expr'], ['(x-3)(x+3)', 'x^2-9', 'expr'], ['(x+3)(x-3)', 'x^2-9', 'expr'],
  ['(x-3)(x^2+3x+9)', 'x^3-27', 'expr'], ['(x-3)(x-4)', 'x^2-7x+12', 'expr'], ['(x-4)(x-3)', 'x^2-7x+12', 'expr'], ['(x+1)^2', 'x^2+2x+1', 'expr'],
  ['x^2+2x+1', '(x+1)^2', 'expr'], ['(2x-1)(x+5)', '2x^2+9x-5', 'expr'], ['x(x-5)', 'x^2-5x', 'expr'], ['3x(x+2)', '3x^2+6x', 'expr'],
  ['(x-y)(x+y)', 'x^2-y^2', 'expr'], ['(x+y)^2', 'x^2+2xy+y^2', 'expr'], ['xy+x', 'x(y+1)', 'expr'], ['-(x-2)', '2-x', 'expr'],
  ['(a+b)(a-b)', 'a^2-b^2', 'expr'], ['2(x+1)', '2x+2', 'expr'], ['(x^2-9)/(x-3)', 'x+3', 'expr'], ['(x-3)(x+3)/((x+2)(x+3))*(x+2)/(x-3)', '1', 'expr'],
  ['x^3-27', '(x-3)(x^2+3x+9)', 'expr'], ['4x^2-1', '(2x-1)(2x+1)', 'expr'], ['(x-1)(x+1)(x^2+1)', 'x^4-1', 'expr'], ['x*x', 'x^2', 'expr'],
  ['x^2*x^3', 'x^5', 'expr'], ['(x^2)^3', 'x^6', 'expr'], ['x^-1', '1/x', 'expr'], ['1/(x+1)+1/(x-1)', '2x/(x^2-1)', 'expr'],
  ['3x+2x', '5x', 'expr'], ['2x*3', '6x', 'expr'], ['x/2+x/2', 'x', 'expr'], ['(6x+3)/3', '2x+1', 'expr'],
  // Arabic variable names, digits and function names
  ['س^2-9', 'x^2-9', 'expr'], ['(س-3)(س+3)', 'x^2-9', 'expr'], ['2س+1', '2x+1', 'expr'], ['س ص', 'xy', 'expr'], ['س^2+ص^2', 'x^2+y^2', 'expr'],
  ['\u0663س-\u0667', '3x-7', 'expr'], ['\u0661/\u0662', '0.5', 'expr'], ['\u0662\u066b\u0665', '5/2', 'expr'], ['جا(30°)', '1/2', 'expr'], ['جتا(60°)', '0.5', 'expr'],
  ['ظا(45°)', '1', 'expr'], ['جا^2(س)+جتا^2(س)', '1', 'expr'], ['2س(س-5)', '2x^2-10x', 'expr'], ['ع+1', 'z+1', 'expr'], ['ص=2س+1', '2x+1', 'expr'],
  ['س = 3', '3', 'expr'], ['س=\u0668√\u0662', '8√2', 'expr'], ['لو(100)', '2', 'expr'], ['(س+ص)^2', 'x^2+2xy+y^2', 'expr'], ['س÷2', 'x/2', 'expr'],
  // keypad symbols, implicit multiplication, constants
  ['2×3', '6', 'expr'], ['12÷4', '3', 'expr'], ['2·π', '2pi', 'expr'], ['π r^2', 'pi*r^2', 'expr'], ['4/3π r³', '4/3*pi*r^3', 'expr'],
  ['x²', 'x^2', 'expr'], ['2(3)', '6', 'expr'], ['(2)(3)', '6', 'expr'], ['−5', '-5', 'expr'], ['|−3|', '3', 'expr'],
  ['5!', '120', 'expr'], ['e^0', '1', 'expr'], ['36π', '113.0973355292', 'expr'], ['x**2', 'x^2', 'expr'], ['sin(pi/6)', '0.5', 'expr'],
  ['f(x)=3x^2', '3x^2', 'expr'], ['y = -2x + 3', '3-2x', 'expr'], ['3^-2', '1/9', 'expr'], ['10^3', '1000', 'expr'], ['2^10', '1024', 'expr'],
  // equations (a constant multiple is the same equation)
  ['9x^2+25y^2=225', 'x^2/25+y^2/9=1', 'equation'], ['x^2-5x+6=0', '(x-2)(x-3)=0', 'equation'], ['2x+4=0', 'x+2=0', 'equation'],
  ['y=2x+1', '2x-y+1=0', 'equation'], ['ص=2س+1', 'y=2x+1', 'equation'], ['x=5', 'x=5', 'equation'], ['5', 'x=5', 'equation'],
  ['(1+x)/2=3', 'x+1=6', 'equation'], ['x^2+y^2=25', '2x^2+2y^2=50', 'equation'], ['3x-6=0', 'x=2', 'equation'], ['y-3=2(x-1)', 'y=2x+1', 'equation'],
  ['x^2-5x+6', 'x^2-5x+6=0', 'equation'], ['-x=-5', 'x=5', 'equation'], ['y=-6', 'y=-6', 'equation'], ['2y=-12', 'y=-6', 'equation'],
  // sets (order free) and ±
  ['{2, 3}', '2, 3', 'set'], ['{3, 2}', '2, 3', 'set'], ['x=2 أو x=3', '2, 3', 'set'], ['x = 3 or x = 2', '2, 3', 'set'], ['x=±3', '3, -3', 'set'],
  ['±3', '-3, 3', 'set'], ['3, -3', '{-3, 3}', 'set'], ['س=\u0662 أو س=\u0663', '{2,3}', 'set'], ['{1/2, -5}', '0.5, -5', 'set'], ['(2±√3)', '2+√3, 2-√3', 'set'],
  ['{(1,2), (3,4)}', '(3,4), (1,2)', 'set'], ['(3,4), (1,2)', '(1,2), (3,4)', 'set'], ['{0, 5}', 'x=0 or x=5', 'set'], ['x=0 و x=5', '0, 5', 'set'], ['{-√2, √2}', '±√2', 'set'],
  // ordered pairs and points
  ['(2, 3)', '(2, 3)', 'tuple'], ['(5, -6)', '(5, -6)', 'tuple'], ['x=5, y=-6', '(5, -6)', 'tuple'], ['(1/2, √4)', '(0.5, 2)', 'tuple'], ['(\u0662، \u0663)', '(2, 3)', 'tuple'],
  ['(س=1, ص=2)', '(1, 2)', 'tuple'], ['(√8, 0)', '(2√2, 0)', 'tuple'], ['(-1, 4/2)', '(-1, 2)', 'tuple'], ['2, 3', '(2, 3)', 'tuple'], ['[2, 3]', '(2, 3)', 'tuple'],
  // intervals and inequalities
  ['x > -4', '(-4, inf)', 'interval'], ['-4 < x', '(-4, ∞)', 'interval'], ['(-4, ∞)', 'x > -4', 'interval'], ['-2x < 8', 'x > -4', 'interval'],
  ['-2 <= x < 3', '[-2, 3)', 'interval'], ['-2 ≤ x < 3', '[-2, 3)', 'interval'], ['[-2, 3)', '-4 <= 2x < 6', 'interval'], ['3 > x >= -2', '[-2, 3)', 'interval'],
  ['x < -1 or x > 2', '(-inf, -1) ∪ (2, inf)', 'interval'], ['x > 2 أو x < -1', 'x<-1 or x>2', 'interval'], ['x <= 5', '(-∞, 5]', 'interval'], ['س ≥ 0', '[0, inf)', 'interval'],
  ['2x+1 > 7', 'x > 3', 'interval'], ['x > 3', '7 < 2x+1', 'interval'], ['(-inf, 5]', 'x <= 5', 'interval'],
];

const DIFFERENT: [string, string, Kind][] = [
  ['1/3', '0.33', 'expr'], ['2/3', '3/2', 'expr'], ['-1/2', '1/2', 'expr'], ['1/2', '2', 'expr'], ['0.5', '0.05', 'expr'],
  ['√50', '25√2', 'expr'], ['5√2', '2√5', 'expr'], ['√8', '4', 'expr'], ['2√3', '3√2', 'expr'], ['√2', '2', 'expr'],
  ['2(x-3)(x+3)', '2x^2+18', 'expr'], ['(x-3)(x+3)', 'x^2+9', 'expr'], ['(x-3)(x-4)', 'x^2+7x+12', 'expr'], ['(x+1)^2', 'x^2+1', 'expr'], ['x^2+2x+1', '(x-1)^2', 'expr'],
  ['(x-3)(x^2-3x+9)', 'x^3-27', 'expr'], ['2x+3', '2x-3', 'expr'], ['x^2', '2x', 'expr'], ['x^3', 'x^2', 'expr'], ['(x+y)^2', 'x^2+y^2', 'expr'],
  ['3x', '3y', 'expr'], ['x+1', '1', 'expr'], ['x', '1', 'expr'], ['s^2', 'x^2', 'expr'], ['(x^2-9)/(x-3)', 'x-3', 'expr'],
  ['س^2+9', 'x^2-9', 'expr'], ['ص', 'x', 'expr'], ['\u0663س', '2x', 'expr'], ['جا(30°)', '√3/2', 'expr'], ['جتا(30°)', '1/2', 'expr'],
  ['2+2', '5', 'expr'], ['π', '3.14', 'expr'], ['36π', '113', 'expr'], ['-5', '5', 'expr'], ['|-3|', '-3', 'expr'],
  ['x^2-5x+6=0', 'x^2+5x+6=0', 'equation'], ['2x+4=0', 'x-2=0', 'equation'], ['y=2x+1', 'y=2x-1', 'equation'], ['4', 'x=5', 'equation'], ['x=2', 'x^2-5x+6=0', 'equation'],
  ['9x^2+25y^2=225', 'x^2/9+y^2/25=1', 'equation'], ['x^2+y^2=25', 'x^2+y^2=5', 'equation'], ['0=0', 'x=1', 'equation'], ['y=-6', 'y=6', 'equation'], ['2x+1', 'y=2x+1', 'equation'],
  ['{2, 3}', '2, -3', 'set'], ['{2}', '2, 3', 'set'], ['{2, 3, 4}', '2, 3', 'set'], ['x=3', '3, -3', 'set'], ['{2, 2}', '2, 3', 'set'],
  ['x=2 أو x=4', '2, 3', 'set'], ['±2', '-3, 3', 'set'], ['{(1,2), (4,3)}', '(1,2), (3,4)', 'set'], ['{0}', '0, 5', 'set'], ['5', '0, 5', 'set'],
  ['(3, 2)', '(2, 3)', 'tuple'], ['(5, 6)', '(5, -6)', 'tuple'], ['(2)', '(2, 3)', 'tuple'], ['(2, 3, 4)', '(2, 3)', 'tuple'], ['x=-6, y=5', '(5, -6)', 'tuple'],
  ['x > 4', '(-4, inf)', 'interval'], ['x >= -4', '(-4, inf)', 'interval'], ['x < -4', 'x > -4', 'interval'], ['-2 < x < 3', '[-2, 3)', 'interval'], ['[-2, 3]', '[-2, 3)', 'interval'],
  ['x < -1', 'x<-1 or x>2', 'interval'], ['-2x < 8', 'x < -4', 'interval'], ['x <= 5', '(-∞, 5)', 'interval'], ['x > 3', '(3, 7)', 'interval'], ['x>2 or x<1', 'x<-1 or x>2', 'interval'],
];

const UNREADABLE = ['', '   ', '((2', '2+', 'x =', 'hello world!(', '2 ++ ', ')(', '{', '√'];

describe('equivalent forms are accepted', () => {
  it.each(SAME)('%s ≡ %s (%s)', (input, ref, kind) => {
    expect(checkAnswer(input, keyFrom(ref, kind))).toBe('match');
  });
});

describe('wrong results are refused', () => {
  it.each(DIFFERENT)('%s ≢ %s (%s)', (input, ref, kind) => {
    expect(checkAnswer(input, keyFrom(ref, kind))).not.toBe('match');
  });
});

describe('unreadable input', () => {
  it.each(UNREADABLE)('%j is not marked right', (input) => {
    expect(checkAnswer(input, keyFrom('2', 'expr'))).not.toBe('match');
  });
  it('says unreadable rather than wrong for broken maths', () => {
    expect(checkAnswer('((2', keyFrom('2'))).toBe('unreadable');
    expect(checkAnswer('3', keyFrom('2'))).toBe('wrong');
  });
});

it('checks at least 200 pairs', () => {
  expect(SAME.length + DIFFERENT.length).toBeGreaterThanOrEqual(200);
});

describe('keys written by the content pipeline (rubric/1)', () => {
  // Copied from content/pipeline/samples-g9/rubric.json (Z2): SymPy computed these numbers.
  const keys: [StepKey, string, string][] = [
    [{ kind: 'expr', vars: [], points: [{}], values: [[7.0710678119, 0]] }, '5√2', '7'],
    [{ kind: 'expr', vars: ['x'], points: [{ x: 0.5 }, { x: 1.3 }, { x: 2.1 }], values: [[-8.75, 0], [-7.31, 0], [-4.59, 0]] }, '(x+3)(x-3)', '(x-3)^2'],
    [{ kind: 'equation', vars: ['x'], points: [{ x: 0.5 }, { x: 1.3 }, { x: 2.1 }], values: [[-2.25, 0], [-1.85, 0], [-1.45, 0]] }, 'x + 1 = 6', 'x = 6'],
    [{ kind: 'equation', vars: ['y'], points: [{ y: 0.5 }, { y: 1.3 }, { y: 2.1 }], values: [[6.5, 0], [7.3, 0], [8.1, 0]] }, 'ص = -6', 'y = 6'],
    [{ kind: 'tuple', items: [{ kind: 'expr', vars: [], points: [{}], values: [[5, 0]] }, { kind: 'expr', vars: [], points: [{}], values: [[-6, 0]] }] }, '(5, -6)', '(-6, 5)'],
    [{ kind: 'interval', parts: [{ lo: -4, hi: 'inf', lo_open: true, hi_open: true }] }, 'x > -4', 'x > 4'],
    [{ kind: 'interval', parts: [{ lo: -2, hi: 3, lo_open: false, hi_open: true }] }, '-2 ≤ س < 3', '-2 < x < 3'],
  ];
  it.each(keys)('%j', (key, right, wrong) => {
    expect(parseStepKey(JSON.stringify(key))).toEqual(key);
    expect(checkAnswer(right, key)).toBe('match');
    expect(checkAnswer(wrong, key)).not.toBe('match');
  });
  it('keyFrom follows the pipeline points rule', () => {
    expect(keyFrom('x^2-9')).toEqual({ kind: 'expr', vars: ['x'], points: [{ x: 0.5 }, { x: 1.3 }, { x: 2.1 }], values: [[-8.75, 0], [-7.31, 0], [-4.59, 0]] });
    const two = keyFrom('x+y') as { points: Record<string, number>[] };
    expect(two.points).toEqual([{ x: 0.5, y: 1.3 }, { x: 1.3, y: 2.1 }, { x: 2.1, y: 0.5 }]);
  });
  it('a prose step or a malformed key is ticked, not typed', () => {
    expect(isCheckable({ kind: 'none' })).toBe(false);
    expect(parseStepKey('{"kind":"expr"}')).toBeNull();
    expect(parseStepKey('not json')).toBeNull();
    expect(isCheckable(keyFrom('2'))).toBe(true);
  });
});

describe('a different method that reaches the same checkpoints', () => {
  // x² − 5x + 6 = 0: by factoring, or by the formula. Both reach the same roots.
  const roots = keyFrom('2, 3', 'set');
  it('factoring and the quadratic formula both reach the stored roots', () => {
    expect(checkAnswer('x = 2 أو x = 3', roots)).toBe('match');
    expect(checkAnswer('x = (5 ± √(25-24))/2', roots)).toBe('match');
    expect(checkAnswer('(5±1)/2', roots)).toBe('match');
  });
});

describe('labels students add', () => {
  it.each([
    ['55°', '55'], ['10 سم', '10'], ['90π سم³', '90π'], ['90π cm^3', '90π'], ['5 وحدات', '5'], ['جا(30°)', '0.5'],
  ])('%s is read as %s', (input, ref) => {
    expect(checkAnswer(input, keyFrom(ref))).toBe('match');
  });
  it('a unit does not rescue a wrong number', () => {
    expect(checkAnswer('11 سم', keyFrom('10'))).toBe('wrong');
  });
});

describe('science keys: rounded answers and units', () => {
  // What the pipeline stores for "C = 10/3 μF" (rubric.py: tol 2%, unit uF).
  const key: StepKey = { kind: 'expr', vars: [], points: [{}], values: [[10 / 3, 0]], tol: 0.02, unit: 'uF' };
  it.each(['3.33', '3.3', '10/3', '3.33 μF', '3.33 uF', '3.333μF'])('%s is right', (s) => {
    expect(checkAnswer(s, key)).toBe('match');
  });
  it.each(['3.0', '33.3', '3.33 × 10^-6', '0.3'])('%s is wrong', (s) => {
    expect(checkAnswer(s, key)).toBe('wrong');
  });
  it('a maths key with no tol still needs the exact value', () => {
    expect(checkAnswer('3.33', keyFrom('10/3'))).toBe('wrong');
  });
  it('the schema keeps tol and unit', () => {
    expect(parseStepKey(JSON.stringify(key))).toMatchObject({ tol: 0.02, unit: 'uF' });
  });
});
