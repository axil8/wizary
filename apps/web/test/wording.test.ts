// Z23 (absorbs Z18): the wording young students read is checked against a word list and a sentence length.
// Grades 1-3 (band early) and 4-6 (band primary) get their own lines in lib/strings.ts; every word in them must
// be in content/wordlists/young-ar.txt, and sentences stay short.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { BAND_WORDS, BASE_WORDS, S, applyBandWords } from '../src/lib/strings';

const LIST = readFileSync(join(import.meta.dirname, '..', '..', '..', 'content', 'wordlists', 'young-ar.txt'), 'utf8');

/** Same spelling rules on both sides: no vowel marks or tatweel, one alef. */
const norm = (w: string) => w.replace(/[ً-ْـ]/g, '').replace(/[أإآ]/g, 'ا');
const WORDS = new Set(LIST.split('\n').map((l) => l.trim()).filter((l) => l && !l.startsWith('#')).map(norm));

const PREFIX = /^(و|ف)?(ب|ل|ك)?(ال)?/;
const SUFFIX = /(ني|نا|ها|ه|ك|ي)$/;

/** The word, or what is left once the usual clitics are taken off, is in the list. */
function known(raw: string): boolean {
  const w = norm(raw);
  const bare = w.replace(PREFIX, '');
  const tries = [w, bare, w.replace(SUFFIX, ''), bare.replace(SUFFIX, ''), w.replace(/^(و|ف)/, '')];
  // A taa marbuta turns into ت before an ending: درجتك → درجة.
  tries.push(...tries.filter((t) => t.endsWith('ت')).map((t) => `${t.slice(0, -1)}ة`));
  return tries.some((t) => t.length > 0 && WORDS.has(t));
}

const lines = (o: unknown): string[] =>
  typeof o === 'string' ? [o] : o && typeof o === 'object' ? Object.values(o).flatMap(lines) : [];
const tokens = (s: string) => s.split(/[\s،,.:؟?!«»()\-]+/).filter((t) => t && !/^[0-9]+$/.test(t));
const sentences = (s: string) => s.split(/[.؟?!]/).map((x) => x.trim()).filter(Boolean);

describe('young wording (Z23)', () => {
  for (const band of ['early', 'primary'] as const) {
    it(`${band}: every word is on the young word list`, () => {
      const unknown = lines(BAND_WORDS[band]).flatMap(tokens).filter((t) => !known(t));
      expect([...new Set(unknown)]).toEqual([]);
    });
  }

  it('early sentences are at most 8 words, primary at most 12', () => {
    const long = (band: 'early' | 'primary', max: number) =>
      lines(BAND_WORDS[band]).flatMap(sentences).filter((s) => tokens(s).length > max);
    expect(long('early', 8)).toEqual([]);
    expect(long('primary', 12)).toEqual([]);
  });

  it('young lines are never longer than the lines they replace', () => {
    for (const band of ['early', 'primary'] as const) {
      for (const [k, v] of Object.entries(BAND_WORDS[band])) {
        if (typeof v !== 'string') continue;
        const base = (BASE_WORDS as Record<string, unknown>)[k];
        expect(typeof base, k).toBe('string');
        expect(tokens(v).length, `${band}.${k}`).toBeLessThanOrEqual(Math.max(tokens(base as string).length, 6));
      }
    }
  });

  it('switching band swaps the lines and switching back restores them', () => {
    applyBandWords('early');
    expect(S.hintNext).toBe('ساعدني');
    expect(S.hintKinds.nudge).toBe('من أين أبدأ؟');
    applyBandWords('senior');
    expect(S.hintNext).toBe(BASE_WORDS.hintNext);
    expect(S.hintKinds).toEqual(BASE_WORDS.hintKinds);
  });

  it('the word list itself uses English digits only and has no duplicates', () => {
    const entries = LIST.split('\n').map((l) => l.trim()).filter((l) => l && !l.startsWith('#'));
    expect(entries.length).toBe(new Set(entries).size);
    expect(/[٠-٩۰-۹]/.test(LIST)).toBe(false);
  });
});
