// Hard rule: English digits (0-9) only, on every surface, Arabic included.
// Never format numbers with an ar-* locale: those emit Arabic-Indic digits.

const NF = new Intl.NumberFormat('en-US');
const BAD_DIGITS = /[\u0660-\u0669\u06F0-\u06F9]/;

export function formatNumber(n: number): string {
  return NF.format(n);
}

export function hasNonLatinDigits(s: string): boolean {
  return BAD_DIGITS.test(s);
}

/** Converts any Arabic-Indic or Persian digits a user typed into English digits. */
export function toLatinDigits(s: string): string {
  return s
    .replace(/[\u0660-\u0669]/g, (d) => String(d.charCodeAt(0) - 0x0660))
    .replace(/[\u06F0-\u06F9]/g, (d) => String(d.charCodeAt(0) - 0x06f0));
}

/** YYYY-MM-DD in UTC, digits only. */
export function isoDate(ms: number): string {
  return new Date(ms).toISOString().slice(0, 10);
}
