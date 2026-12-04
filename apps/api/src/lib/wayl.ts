// wayl.io payment links (IQD). Webhook verification is complete and tested; creating links is an
// interface only tonight: no WAYL_API_KEY exists, and the link-creation call should be ported from
// newstep's src/lib/wayl.ts (not available to this session) rather than guessed.
import { hmacHex, timingSafeEqual } from './crypto';

export interface WaylClient {
  createLink(input: { referenceId: string; amountIqd: number; description: string; webhookUrl: string; redirectUrl: string }): Promise<{ url: string }>;
}

export class PaymentsNotConfigured extends Error {}

export const noWayl: WaylClient = {
  async createLink() {
    throw new PaymentsNotConfigured('payments_not_configured');
  },
};

/** x-wayl-signature-256 = hex HMAC-SHA256 of the raw body with the webhook secret; compared in constant time. */
export async function verifyWaylSignature(secretValue: string, rawBody: ArrayBuffer, header: string | undefined): Promise<boolean> {
  if (!header) return false;
  const got = header.trim().toLowerCase().replace(/^sha256=/, '');
  const want = await hmacHex(secretValue, rawBody);
  return timingSafeEqual(got, want);
}
