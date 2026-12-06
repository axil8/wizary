// Share and referral (Z26). Two modules, both off by default:
// - `share_cards`: a name-free card of the student's week, drawn on their own phone as an image they can send.
//   It never carries a name, a PIN, a school, a grade, a rank or a score out of 100: only effort, and only
//   good news (marks won back, questions solved, days studied). A week with nothing to show has no card.
// - `referral`: a short code a student gives a friend. The friend gets extra free photo markings at once; the
//   code's holder gets the same once the friend has solved a question, at most `holderRewardsMax` times per
//   device. Extras are photo markings, so this only opens while photo marking is on.

export const SHARE_DAYS = 7;

/** The week the card speaks about, from stored attempts. Effort only, for the caller's own record. */
export interface ShareWeek {
  /** Baghdad dates, YYYY-MM-DD. */
  from: string;
  to: string;
  /** The subject with the most work this week (Arabic name), or null when there was none. */
  subjectAr: string | null;
  /** Marks won back: on questions that had lost marks before and got full marks this week. */
  recovered: number;
  /** Questions that lost marks before and got full marks this week. */
  fixed: number;
  /** Distinct questions marked this week. */
  questions: number;
  /** Days with at least one marked question. */
  daysActive: number;
}

export interface ShareCardText {
  /** The big line, e.g. «استرجعت 9 درجات في الرياضيات». */
  headline: string;
  /** The small line under it, e.g. «وحللت 14 سؤالاً في 4 أيام». Empty when there is nothing more to say. */
  detail: string;
  /** «هذا الأسبوع · 2027-02-25 إلى 2027-03-03» */
  when: string;
}

/** Arabic counted nouns with English digits: 1, 2, 3–10 and 11+ take different forms. */
function count(n: number, one: string, two: string, few: string, many: string): string {
  if (n === 1) return one;
  if (n === 2) return two;
  if (n >= 3 && n <= 10) return `${n} ${few}`;
  return `${n} ${many}`;
}

export const marksAr = (n: number) => count(n, 'درجة واحدة', 'درجتين', 'درجات', 'درجة');
export const questionsAr = (n: number) => count(n, 'سؤالاً واحداً', 'سؤالين', 'أسئلة', 'سؤالاً');
export const daysAr = (n: number) => count(n, 'يوم واحد', 'يومين', 'أيام', 'يوماً');

/**
 * The card's words. Only good news: marks won back first, then questions solved. null when the week has
 * nothing to share (the screen then says how to get a card instead).
 */
export function shareCardText(w: ShareWeek): ShareCardText | null {
  if (w.questions < 1) return null;
  const inSubject = w.subjectAr ? ` في ${w.subjectAr}` : '';
  const when = `هذا الأسبوع · ${w.from} إلى ${w.to}`;
  if (w.recovered > 0) {
    const days = w.daysActive > 1 ? ` في ${daysAr(w.daysActive)}` : '';
    return { headline: `استرجعت ${marksAr(w.recovered)}${inSubject}`, detail: `وحللت ${questionsAr(w.questions)}${days}`, when };
  }
  const detail = w.daysActive > 1 ? `درست ${daysAr(w.daysActive)} من 7` : '';
  return { headline: `حللت ${questionsAr(w.questions)}${inSubject}`, detail, when };
}

// ---------- referral ----------

export const REFERRAL = {
  /** Extra photo markings the friend gets on entering a code. */
  inviteeBonus: 3,
  /** Extra photo markings the code holder gets per friend who solved a question. */
  holderBonus: 3,
  /** Most friends a holder is rewarded for (per device, ever): 5 × 3 = 15 extras at most. */
  holderRewardsMax: 5,
  /** Most friends who can enter one code (stops one code being farmed by cleared cookies). */
  usesPerCodeMax: 30,
  /** Code entries (right or wrong) per IP per day: a brake on guessing and farming. */
  redeemsPerIpPerDay: 5,
  codeLength: 6,
  /** No 0/O, 1/I/L: easy to read aloud and type. */
  codeAlphabet: 'ABCDEFGHJKMNPQRSTUVWXYZ23456789',
} as const;

/** Upper case, spaces and dashes dropped. Returns null when it cannot be a code. */
export function normalizeReferralCode(raw: string): string | null {
  const s = raw.toUpperCase().replace(/[\s-]/g, '');
  if (s.length !== REFERRAL.codeLength) return null;
  for (const ch of s) if (!REFERRAL.codeAlphabet.includes(ch)) return null;
  return s;
}

export function makeReferralCode(randomBytes: (n: number) => Uint8Array): string {
  const a = REFERRAL.codeAlphabet;
  let out = '';
  // Rejection sampling, so every letter is equally likely.
  while (out.length < REFERRAL.codeLength) {
    for (const b of randomBytes(16)) {
      if (b < 256 - (256 % a.length)) out += a[b % a.length];
      if (out.length === REFERRAL.codeLength) break;
    }
  }
  return out;
}

export interface ReferralStatus {
  /** False while photo marking is off: extras would be worth nothing, so the screen explains and stops. */
  open: boolean;
  /** This device's code, or null until it makes one. */
  code: string | null;
  /** Friends who entered the code. */
  friends: number;
  /** Friends the holder was rewarded for (they solved a question), at most REFERRAL.holderRewardsMax. */
  rewarded: number;
  /** Extras earned and still unused on this device. */
  bonusLeft: number;
  /** True when this device already entered someone's code (one per device, ever). */
  usedCode: boolean;
  /** PIN holders have their own marking quota: extras only apply to free devices. */
  pin: boolean;
}

export type ReferralRedeemError = 'code_invalid' | 'code_not_found' | 'own_code' | 'already_used' | 'code_full' | 'pin_holder' | 'referral_closed';
