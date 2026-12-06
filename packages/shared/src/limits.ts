// Product limits. Change here; the API and the UI both read them.
import type { ExamStage } from './types';
export const LIMITS = {
  /** Devices that may hold one PIN at the same time. */
  maxDevicesPerPin: 2,
  /** Failed PIN redeems allowed per IP per window before we refuse. */
  pinFailsPerIp: 5,
  pinFailWindowSec: 600,
  /**
   * Free tier: photo readings per device per UTC day, without a PIN. Photo reading is the paid extra (Zaid,
   * 2026-12-05); one free try a day lets a student see it work before paying. ASSUMED (Z25): 0 = subscribers only.
   */
  freeMarkingsPerDay: 1,
  /** Free tier, second line of defence when cookies are cleared: per IP per day. */
  freeMarkingsPerIpPerDay: 10,
  /** PIN holders: photo markings per UTC day and per season. */
  pinMarkingsPerDay: 20,
  pinMarkingsPerSeason: 400,
  /** Socratic tutor turns per PIN per day. Free users get none (the stored hints and self-check are free). */
  pinTutorTurnsPerDay: 30,
  /** Hard global cap on paid AI calls per UTC day (a spend ceiling). */
  globalAiCallsPerDay: 3000,
  /**
   * Photo readings per UTC day on the Workers AI engine (Z25). The free plan gives 10,000 neurons a day and a
   * photo uses about 11, so 800 keeps a margin; past it students see "busy, try later" instead of an error.
   */
  photoReadsPerDay: 800,
  /**
   * Socratic tutor turns per UTC day on the Workers AI engine (Z28), all students together. A turn uses about
   * 20 neurons, so 250 turns ≈ 5,000. ASSUMED split of the free 10,000: with both on, photo reading's 800 would
   * not fit; lower photoReadsPerDay to about 400 then, or move to Workers Paid ($5/month + use) with Zaid's yes.
   */
  tutorTurnsPerDay: 250,
  /** Upload size cap for a marking photo after client-side compression. */
  maxImageBytes: 1_500_000,
  /** Longest image edge the client sends (Claude's sweet spot). */
  maxImageEdgePx: 1568,
  /** Signed upload / image URL lifetime. */
  signedUrlTtlSec: 300,
  /** Default season end: after the third round (Nov 2027), PLAN-2027 §A.2. Per stage below. */
  seasonEndsAt: Date.UTC(2027, 10, 30),
} as const;

/** A PIN's season ends after its stage's last round of the year (third round, November). */
export const SEASON_ENDS_AT: Record<ExamStage, number> = {
  6: Date.UTC(2027, 10, 30),
  9: Date.UTC(2027, 10, 30),
  12: Date.UTC(2027, 10, 30),
};

/** Wholesale pack prices in IQD (PRD §8: ~7–10k per PIN). PLACEHOLDERS until Zaid sets them. */
export const PACK_PRICES_IQD: Record<25 | 50 | 100, number> = { 25: 250_000, 50: 450_000, 100: 800_000 };

/**
 * Student passes (Z9, PLAN-2027 price row), bought once through a wayl link, valid for the season.
 * Grade 12: one subject, or every subject of the branch (including subjects that go live later).
 * Grades 9 and 6: one pass for the whole grade. Integer IQD. null = not sold.
 */
export type PassKind = 'subject' | 'branch';
export const PASS_PRICES_IQD: Record<ExamStage, Record<PassKind, number | null>> = {
  12: { subject: 25_000, branch: 50_000 },
  9: { subject: null, branch: 20_000 },
  6: { subject: null, branch: 15_000 },
};
