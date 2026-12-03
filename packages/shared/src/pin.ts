// PIN codes: 10 characters of Crockford base32 (about 50 bits).
// Shown to people as XXXXX-XXXXX; stored server-side only as an HMAC.

export const PIN_ALPHABET = '0123456789ABCDEFGHJKMNPQRSTVWXYZ';
export const PIN_LENGTH = 10;

/** Uppercases, drops separators and spaces, and maps the Crockford look-alikes (O→0, I/L→1). */
export function normalizePin(input: string): string {
  return input
    .toUpperCase()
    .replace(/[\s\-_.]/g, '')
    .replace(/O/g, '0')
    .replace(/[IL]/g, '1');
}

export function isValidPinShape(normalized: string): boolean {
  if (normalized.length !== PIN_LENGTH) return false;
  for (const ch of normalized) if (!PIN_ALPHABET.includes(ch)) return false;
  return true;
}

export function formatPin(normalized: string): string {
  return `${normalized.slice(0, 5)}-${normalized.slice(5)}`;
}

/** Generates a PIN from a CSPRNG. 32 is a power of two, so `byte & 31` has no modulo bias. */
export function generatePin(random: (n: number) => Uint8Array): string {
  const bytes = random(PIN_LENGTH);
  let out = '';
  for (const b of bytes) out += PIN_ALPHABET[b & 31];
  return out;
}
