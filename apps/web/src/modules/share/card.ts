// Draws the share card (Z26) on the student's own phone: a 1080×1350 PNG (the 4:5 shape Instagram, WhatsApp
// status and Telegram all show whole). It holds only the week's effort and, if the student chooses, their
// referral code. No name, no PIN, no school, no grade out of 100.
import { PRODUCT_NAME, type ShareCardText } from '@wizary/shared';

export const CARD_W = 1080;
export const CARD_H = 1350;
const FONT = '"IBM Plex Sans Arabic", system-ui, sans-serif';
// Wizary tokens (DESIGN.md): paper, sheet, ink, indigo accent, green for marks earned.
const C = { page: '#F7F5F1', sheet: '#FFFFFF', ink: '#1B1815', ink2: '#5A5146', ink3: '#776D5F', line: '#E3DDD3', accent: '#4652C8', tint: '#EEF0FB', success: '#1B9E5A' };

export interface CardInput {
  text: ShareCardText;
  /** The big number: «+9» marks won back, or «14» questions solved. English digits only. */
  hero: string;
  /** What the number is, shown as the headline: «درجات استرجعتها في الرياضيات». */
  heroLabel: string;
  /** The student's referral code, only when they ticked "add my code". */
  code: string | null;
  host: string;
}

function wrap(ctx: CanvasRenderingContext2D, text: string, maxW: number): string[] {
  const words = text.split(' ');
  const lines: string[] = [];
  let line = '';
  for (const w of words) {
    const next = line ? `${line} ${w}` : w;
    if (ctx.measureText(next).width > maxW && line) { lines.push(line); line = w; } else line = next;
  }
  if (line) lines.push(line);
  return lines;
}

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export async function drawCard(canvas: HTMLCanvasElement, input: CardInput): Promise<void> {
  try { await Promise.all([document.fonts.load(`700 80px ${FONT}`), document.fonts.load(`400 40px ${FONT}`), document.fonts.load(`600 40px ${FONT}`)]); } catch { /* system font */ }
  canvas.width = CARD_W;
  canvas.height = CARD_H;
  const ctx = canvas.getContext('2d')!;
  ctx.direction = 'rtl';
  ctx.textAlign = 'right';
  ctx.textBaseline = 'alphabetic';
  const M = 72; // outer margin
  const P = 80; // inner padding
  const start = CARD_W - M - P; // the right edge text starts from (RTL)
  const maxW = CARD_W - 2 * (M + P);

  ctx.fillStyle = C.page;
  ctx.fillRect(0, 0, CARD_W, CARD_H);
  ctx.fillStyle = C.sheet;
  roundRect(ctx, M, M, CARD_W - 2 * M, CARD_H - 2 * M, 48);
  ctx.fill();
  ctx.strokeStyle = C.line;
  ctx.lineWidth = 2;
  ctx.stroke();

  // Product name, top.
  let y = M + P + 40;
  ctx.fillStyle = C.accent;
  ctx.font = `700 44px ${FONT}`;
  ctx.fillText(PRODUCT_NAME, start, y);
  ctx.fillStyle = C.ink3;
  ctx.font = `400 32px ${FONT}`;
  // Dates stay left-to-right inside the Arabic line.
  ctx.fillText(input.text.when.replace(/\d{4}-\d{2}-\d{2}/g, '\u2066$&\u2069'), start, y + 56);

  // The hero number, the way a teacher circles the score.
  y += 300;
  ctx.fillStyle = C.success;
  ctx.font = `700 240px ${FONT}`;
  ctx.direction = 'ltr';
  ctx.textAlign = 'right';
  ctx.fillText(input.hero, start, y);
  ctx.direction = 'rtl';

  // What the number is, as the headline («درجات استرجعتها في الرياضيات»).
  y += 110;
  ctx.fillStyle = C.ink;
  ctx.font = `700 64px ${FONT}`;
  for (const l of wrap(ctx, input.heroLabel, maxW)) { ctx.fillText(l, start, y); y += 88; }
  if (input.text.detail) {
    ctx.fillStyle = C.ink2;
    ctx.font = `400 44px ${FONT}`;
    for (const l of wrap(ctx, input.text.detail, maxW)) { ctx.fillText(l, start, y); y += 64; }
  }

  // Footer: what the app is, and the code if the student added it.
  const fy = CARD_H - M - P - (input.code ? 150 : 40);
  ctx.strokeStyle = C.line;
  ctx.beginPath();
  ctx.moveTo(M + P, fy - 70);
  ctx.lineTo(CARD_W - M - P, fy - 70);
  ctx.stroke();
  ctx.fillStyle = C.ink2;
  ctx.font = `600 38px ${FONT}`;
  ctx.fillText('صحّح حلّك خطوة بخطوة، مجاناً', start, fy);
  ctx.fillStyle = C.ink3;
  ctx.font = `400 32px ${FONT}`;
  ctx.direction = 'ltr';
  ctx.fillText(input.host, start, fy + 52);
  ctx.direction = 'rtl';
  if (input.code) {
    const bx = M + P;
    const by = fy + 90;
    ctx.fillStyle = C.tint;
    roundRect(ctx, bx, by, CARD_W - 2 * (M + P), 84, 20);
    ctx.fill();
    ctx.fillStyle = C.accent;
    ctx.font = `600 36px ${FONT}`;
    ctx.fillText('رمز الدعوة', start - 28, by + 55);
    ctx.direction = 'ltr';
    ctx.textAlign = 'left';
    ctx.font = `700 44px ${FONT}`;
    ctx.fillText(input.code, bx + 28, by + 58);
    ctx.textAlign = 'right';
    ctx.direction = 'rtl';
  }
}

export function canvasBlob(canvas: HTMLCanvasElement): Promise<Blob> {
  return new Promise((res, rej) => canvas.toBlob((b) => (b ? res(b) : rej(new Error('no image'))), 'image/png'));
}
