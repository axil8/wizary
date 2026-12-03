// Cloudflare Turnstile, only when VITE_TURNSTILE_SITE_KEY is set at build time (it must be set
// together with the Worker's TURNSTILE_SECRET). Without it the API skips the check.
const SITE_KEY = import.meta.env.VITE_TURNSTILE_SITE_KEY as string | undefined;

declare global {
  interface Window {
    turnstile?: { render: (el: HTMLElement, o: Record<string, unknown>) => string; reset: (id?: string) => void };
  }
}

export const turnstileEnabled = Boolean(SITE_KEY);

export function loadTurnstile(el: HTMLElement, onToken: (t: string) => void) {
  if (!SITE_KEY) return;
  const render = () => window.turnstile?.render(el, { sitekey: SITE_KEY, callback: onToken, language: 'ar', size: 'flexible' });
  if (window.turnstile) return void render();
  const s = document.createElement('script');
  s.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js';
  s.async = true;
  s.onload = render;
  document.head.appendChild(s);
}
