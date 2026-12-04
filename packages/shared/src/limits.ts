// Product limits. Change here; the API and the UI both read them.
export const LIMITS = {
  /** Devices that may hold one PIN at the same time. */
  maxDevicesPerPin: 2,
  /** Failed PIN redeems allowed per IP per window before we refuse. */
  pinFailsPerIp: 5,
  pinFailWindowSec: 600,
  /** Free tier: photo markings per device per UTC day, without a PIN. */
  freeMarkingsPerDay: 3,
  /** Free tier, second line of defence when cookies are cleared: per IP per day. */
  freeMarkingsPerIpPerDay: 10,
  /** PIN holders: photo markings per UTC day and per season. */
  pinMarkingsPerDay: 20,
  pinMarkingsPerSeason: 400,
  /** Tutor ("ask why") turns per PIN per day. Free users get none. */
  pinTutorTurnsPerDay: 30,
  /** Hard global cap on paid AI calls per UTC day (a spend ceiling). */
  globalAiCallsPerDay: 3000,
  /** Upload size cap for a marking photo after client-side compression. */
  maxImageBytes: 1_500_000,
  /** Longest image edge the client sends (Claude's sweet spot). */
  maxImageEdgePx: 1568,
  /** Signed upload / image URL lifetime. */
  signedUrlTtlSec: 300,
  /** Season pass ends after the round-2 exams (UTC). */
  seasonEndsAt: Date.UTC(2027, 7, 31),
} as const;

/** Wholesale pack prices in IQD (PRD §8: ~7–10k per PIN). PLACEHOLDERS until Zaid sets them. */
export const PACK_PRICES_IQD: Record<25 | 50 | 100, number> = { 25: 250_000, 50: 450_000, 100: 800_000 };
