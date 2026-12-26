import type { Dua } from '@misbaha/content';

export interface DuaImageOptions {
  dua: Dua;
  lang: 'en' | 'ar' | 'ur';
  appName: string;
  appNameArabic: string;
  title: string;      // "Dua of the Day" in the user's language
  url: string;        // '' = no link line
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

/** Draws the dua as a 1080x1350 picture (logo, Arabic, meaning, source, app name and link) on a canvas. Runs fully on the phone. */
export async function renderDuaImage(o: DuaImageOptions): Promise<Blob> {
  try { await Promise.all([document.fonts.load('48px Amiri'), document.fonts.load('32px Inter'), document.fonts.load('32px "Noto Nastaliq Urdu"')]); } catch { /* fonts API missing: fall back */ }
  const c = document.createElement('canvas'); c.width = W; c.height = H;
  const ctx = c.getContext('2d')!;
  const { colors: k } = o;
  ctx.fillStyle = k.bg; ctx.fillRect(0, 0, W, H);
  // frame
  ctx.strokeStyle = k.accent; ctx.globalAlpha = 0.55; ctx.lineWidth = 3; ctx.strokeRect(36, 36, W - 72, H - 72);
  ctx.globalAlpha = 0.25; ctx.strokeRect(52, 52, W - 104, H - 104); ctx.globalAlpha = 1;

  // header: logo + title
  const logo = await loadImage('./icon.svg');
  if (logo) ctx.drawImage(logo, W / 2 - 55, 92, 110, 110);
  ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic'; ctx.direction = 'ltr';
  ctx.fillStyle = k.accent; ctx.font = '600 40px Inter, system-ui, sans-serif';
  const titleFont = o.lang === 'en' ? '600 40px Inter, system-ui, sans-serif' : o.lang === 'ur' ? '40px "Noto Nastaliq Urdu", serif' : '700 46px Amiri, serif';
  ctx.font = titleFont; ctx.direction = o.lang === 'en' ? 'ltr' : 'rtl';
  ctx.fillText(o.title, W / 2, 268);

  // footer is fixed; body area sits between
  const bodyTop = 330, footerTop = H - 250, maxW = W - PAD * 2, bodyH = footerTop - bodyTop - 20;
  const meaning = o.lang === 'ur' ? o.dua.ur : o.dua.en;
  const meaningFont = (px: number) => (o.lang === 'ur' ? `${px}px "Noto Nastaliq Urdu", serif` : `${px}px Inter, system-ui, sans-serif`);

  // find the largest sizes that fit; shrink Arabic first, then meaning, drop meaning as a last resort
  let arPx = 84, mPx = 32, showMeaning = true, arLines: string[] = [], mLines: string[] = [];
  const layout = () => {
    ctx.direction = 'rtl'; ctx.font = `${arPx}px Amiri, serif`; arLines = wrap(ctx, o.dua.arabic, maxW);
    ctx.direction = o.lang === 'ur' ? 'rtl' : 'ltr'; ctx.font = meaningFont(mPx); mLines = showMeaning ? wrap(ctx, meaning, maxW) : [];
    const arH = arLines.length * arPx * 1.75;
    const mH = mLines.length * mPx * (o.lang === 'ur' ? 2.0 : 1.5);
    return arH + (mLines.length ? 50 + mH : 0) + 60; // + source line
  };
  while (layout() > bodyH) {
    if (arPx > 34) arPx -= 2; else if (mPx > 22) mPx -= 1; else if (showMeaning) showMeaning = false; else break;
  }
  const total = layout();
  let y = bodyTop + Math.max(0, (bodyH - total) / 2);

  ctx.textAlign = 'center'; ctx.fillStyle = k.accent; ctx.direction = 'rtl'; ctx.font = `${arPx}px Amiri, serif`;
  for (const l of arLines) { y += arPx * 1.75; ctx.fillText(l, W / 2, y - arPx * 0.35); }
  if (mLines.length) {
    y += 50;
    ctx.fillStyle = k.text; ctx.direction = o.lang === 'ur' ? 'rtl' : 'ltr'; ctx.font = meaningFont(mPx);
    for (const l of mLines) { y += mPx * (o.lang === 'ur' ? 2.0 : 1.5); ctx.fillText(l, W / 2, y - mPx * 0.3); }
  }
  y += 56; ctx.fillStyle = k.muted; ctx.direction = 'ltr'; ctx.font = '600 28px Inter, system-ui, sans-serif';
  ctx.fillText(o.dua.ref, W / 2, y);

  // footer: divider, app name, link
  ctx.globalAlpha = 0.5; ctx.fillStyle = k.accent; ctx.fillRect(W / 2 - 60, footerTop + 6, 120, 3); ctx.globalAlpha = 1;
  ctx.fillStyle = k.text; ctx.direction = 'rtl'; ctx.font = '700 50px Amiri, serif'; ctx.fillText(o.appNameArabic, W / 2, footerTop + 80);
  ctx.direction = 'ltr'; ctx.font = '600 30px Inter, system-ui, sans-serif'; ctx.fillStyle = k.muted; ctx.fillText(`${o.appName} · Digital Tasbeeh`, W / 2, footerTop + 128);
  if (o.url) { ctx.fillStyle = k.accent; ctx.font = '600 34px Inter, system-ui, sans-serif'; ctx.fillText(o.url.replace(/^https?:\/\//, ''), W / 2, footerTop + 180); }

  return new Promise((res, rej) => c.toBlob((b) => (b ? res(b) : rej(new Error('image failed'))), 'image/png'));
}
