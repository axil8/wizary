// Cloudflare Turnstile check. Skipped when TURNSTILE_SECRET is not set (local dev and tests).
export type TurnstileVerifier = (secret: string, token: string | undefined, ip: string | undefined) => Promise<boolean>;

export const verifyTurnstile: TurnstileVerifier = async (secretKey, token, ip) => {
  if (!token) return false;
  const form = new FormData();
  form.append('secret', secretKey);
  form.append('response', token);
  if (ip) form.append('remoteip', ip);
  const res = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', { method: 'POST', body: form });
  if (!res.ok) return false;
  const data = (await res.json()) as { success?: boolean };
  return data.success === true;
};
