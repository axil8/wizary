import { describe, expect, it } from 'vitest';
import { formatNumber, generatePin, hasNonLatinDigits, isValidPinShape, normalizePin, toLatinDigits } from '../src';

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
