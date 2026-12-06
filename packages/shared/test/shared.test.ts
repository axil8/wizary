import { describe, expect, it } from 'vitest';
import { formatNumber, generatePin, hasNonLatinDigits, isValidPinShape, normalizePin, toLatinDigits } from '../src';
import { PRODUCT_NAME, cleanChoice, subjectsFor } from '../src';

describe('pin', () => {
  it('normalizes look-alikes and separators', () => {
    expect(normalizePin('abcde-fghio')).toBe('ABCDEFGH10');
    expect(normalizePin(' 12345 6789l ')).toBe('1234567891');
  });
  it('validates shape', () => {
    expect(isValidPinShape('ABCDEFGH10')).toBe(true);
    expect(isValidPinShape('ABCDEFGHU0')).toBe(false); // U is not Crockford
    expect(isValidPinShape('ABC')).toBe(false);
  });
  it('generates valid pins', () => {
    for (let i = 0; i < 50; i++) {
      const p = generatePin((n) => crypto.getRandomValues(new Uint8Array(n)));
      expect(isValidPinShape(p)).toBe(true);
    }
  });
});

describe('digits', () => {
  it('formats with English digits only', () => {
    expect(formatNumber(15000)).toBe('15,000');
    expect(hasNonLatinDigits(formatNumber(1234567))).toBe(false);
  });
  it('converts typed Arabic-Indic digits', () => {
    expect(toLatinDigits('\u0661\u0662\u0663')).toBe('123');
    expect(toLatinDigits('\u06F4\u06F5')).toBe('45');
  });
});


describe('study choice (Z12)', () => {
  const all = [
    { id: 'g12-sci-math', stage: 12 as const, branch: 'scientific' as const, sort: 1 },
    { id: 'g12-sci-physics', stage: 12 as const, branch: 'scientific' as const, sort: 2 },
    { id: 'g12-lit-math', stage: 12 as const, branch: 'literary' as const, sort: 1 },
    { id: 'g9-math', stage: 9 as const, branch: 'general' as const, sort: 1 },
  ];
  it('keeps a valid choice and drops subjects from another branch', () => {
    expect(cleanChoice({ stage: 12, branch: 'scientific', subjects: ['g12-sci-math', 'g12-lit-math', 'g12-sci-math', 7] }, all))
      .toEqual({ stage: 12, branch: 'scientific', subjects: ['g12-sci-math'] });
  });
  it('refuses a branch the stage does not have, or junk', () => {
    expect(cleanChoice({ stage: 9, branch: 'scientific', subjects: [] }, all)).toBeNull();
    expect(cleanChoice({ stage: 11, branch: 'general' }, all)).toBeNull();
    expect(cleanChoice('x', all)).toBeNull();
    expect(cleanChoice(null, all)).toBeNull();
  });
  it('lists subjects of one stage and branch in book order', () => {
    expect(subjectsFor([...all].reverse(), 12, 'scientific').map((e) => e.id)).toEqual(['g12-sci-math', 'g12-sci-physics']);
  });
  it('has one product name', () => {
    expect(PRODUCT_NAME).toBe('وزاري');
  });
});
