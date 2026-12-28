import type { Dua } from '@misbaha/content';

export interface DuaImageOptions {
  dua: Dua;
  lang: 'en' | 'ar' | 'ur';
  title: string;      // "Dua of the Day" in the user's language
  colors: { bg: string; surface: string; accent: string; text: string; muted: string };
}

const W = 1080, H = 1350, PAD = 90;

function wrap(ctx: CanvasRenderingContext2D, text: string, maxW: number): string[] {
  const words = text.split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let cur = '';
  for (const w of words) {
    const test = cur ? `${cur} ${w}` : w;
    if (cur && ctx.measureText(test).width > maxW) { lines.push(cur); cur = w; } else cur = test;
  }
  if (cur) lines.push(cur);
  return lines;
}

function loadImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise((res) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => res(null); i.src = src; });
}

/**
 * Draws the dua as a 1080x1350 picture on a canvas, fully on the phone.
 * Top: logo, "Dua of the Day", the dua's title. Middle: Arabic. Below: English (left) and Urdu (right) side by side, then the source.
 * The app name and link are not drawn; the link goes in the post text instead.
 */
export async function renderDuaImage(o: DuaImageOptions): Promise<Blob> {
  try { await Promise.all([document.fonts.load('48px Amiri'), document.fonts.load('32px Inter'), document.fonts.load('32px "Noto Nastaliq Urdu"')]); } catch { /* fonts API missing: fall back */ }
  const c = document.createElement('canvas'); c.width = W; c.height = H;
  const ctx = c.getContext('2d')!;
  const { colors: k } = o;
  ctx.fillStyle = k.bg; ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = k.accent; ctx.globalAlpha = 0.55; ctx.lineWidth = 3; ctx.strokeRect(36, 36, W - 72, H - 72);
  ctx.globalAlpha = 0.25; ctx.strokeRect(52, 52, W - 104, H - 104); ctx.globalAlpha = 1;

  // header: logo, "Dua of the Day", dua title
  const logo = await loadImage('./icon.svg');
  if (logo) ctx.drawImage(logo, W / 2 - 50, 84, 100, 100);
  ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = k.accent;
  ctx.font = o.lang === 'en' ? '600 40px Inter, system-ui, sans-serif' : o.lang === 'ur' ? '40px "Noto Nastaliq Urdu", serif' : '700 46px Amiri, serif';
  ctx.direction = o.lang === 'en' ? 'ltr' : 'rtl';
  ctx.fillText(o.title, W / 2, 242);
  ctx.fillStyle = k.text; ctx.direction = 'ltr'; ctx.font = '500 30px Inter, system-ui, sans-serif';
  const titleLines = wrap(ctx, o.dua.title, W - PAD * 2);
  titleLines.slice(0, 2).forEach((l, i) => ctx.fillText(l, W / 2, 292 + i * 38));
  const bodyTop = 292 + Math.min(2, titleLines.length) * 38 + 20, bodyBottom = H - 100, maxW = W - PAD * 2, bodyH = bodyBottom - bodyTop;

  // two columns under the Arabic
  const gap = 44, colW = (maxW - gap) / 2;
  const enFont = (px: number) => `${px}px Inter, system-ui, sans-serif`;
  const urFont = (px: number) => `${px}px "Noto Nastaliq Urdu", serif`;
  const UR_LH = 2.05, EN_LH = 1.5, ARROW = 1.75;
  let arPx = 80, mPx = 28;
  let arLines: string[] = [], enLines: string[] = [], urLines: string[] = [];
  const layout = () => {
    ctx.direction = 'rtl'; ctx.font = `${arPx}px Amiri, serif`; arLines = wrap(ctx, o.dua.arabic, maxW);
    ctx.direction = 'ltr'; ctx.font = enFont(mPx); enLines = wrap(ctx, o.dua.en, colW);
    ctx.direction = 'rtl'; ctx.font = urFont(mPx); urLines = wrap(ctx, o.dua.ur, colW);
    const colH = Math.max(enLines.length * mPx * EN_LH, urLines.length * mPx * UR_LH);
    return arLines.length * arPx * ARROW + 46 + colH + 90; // gap + columns + source
  };
  while (layout() > bodyH) { if (arPx > 34) arPx -= 2; else if (mPx > 16) mPx -= 1; else break; }
  const total = layout();
  let y = bodyTop + Math.max(0, (bodyH - total) / 2);

  ctx.textAlign = 'center'; ctx.fillStyle = k.accent; ctx.direction = 'rtl'; ctx.font = `${arPx}px Amiri, serif`;
  for (const l of arLines) { y += arPx * ARROW; ctx.fillText(l, W / 2, y - arPx * 0.35); }
  y += 46;
  const top = y, colH = Math.max(enLines.length * mPx * EN_LH, urLines.length * mPx * UR_LH);
  // divider between the columns
  ctx.globalAlpha = 0.35; ctx.fillStyle = k.accent; ctx.fillRect(W / 2 - 1, top, 2, colH); ctx.globalAlpha = 1;
  // English: left column, left aligned
  ctx.fillStyle = k.text; ctx.textAlign = 'left'; ctx.direction = 'ltr'; ctx.font = enFont(mPx);
  enLines.forEach((l, i) => ctx.fillText(l, PAD, top + (i + 1) * mPx * EN_LH - mPx * 0.3));
  // Urdu: right column, right aligned
  ctx.textAlign = 'right'; ctx.direction = 'rtl'; ctx.font = urFont(mPx);
  urLines.forEach((l, i) => ctx.fillText(l, W - PAD, top + (i + 1) * mPx * UR_LH - mPx * 0.55));
  y = top + colH + 64;
  ctx.textAlign = 'center'; ctx.fillStyle = k.muted; ctx.direction = 'ltr'; ctx.font = '600 28px Inter, system-ui, sans-serif';
  ctx.fillText(o.dua.ref, W / 2, y);

  return new Promise((res, rej) => c.toBlob((b) => (b ? res(b) : rej(new Error('image failed'))), 'image/png'));
}
