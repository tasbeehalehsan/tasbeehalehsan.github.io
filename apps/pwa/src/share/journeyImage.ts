export interface JourneyImageOptions {
  lang: 'en' | 'ar' | 'ur';
  appName: string; appNameArabic: string;
  title: string;                                   // "My dhikr journey"
  date: string;                                    // formatted date line
  stats: { label: string; value: string }[];       // 4 tiles: today, days in a row, lifetime, this month
  weekTitle: string;
  days: { label: string; v: number; text: string }[]; // last 7 days, oldest first
  url: string;
  colors: { bg: string; surface: string; accent: string; text: string; muted: string };
}
const W = 1080, H = 1350;
const loadImage = (src: string) => new Promise<HTMLImageElement | null>((res) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => res(null); i.src = src; });

/** Draws the progress summary as a 1080x1350 picture on the phone. No names, no data leaves the phone except what the user shares. */
export async function renderJourneyImage(o: JourneyImageOptions): Promise<Blob> {
  try { await Promise.all([document.fonts.load('48px Amiri'), document.fonts.load('32px Inter'), document.fonts.load('32px "Noto Nastaliq Urdu"')]); } catch { /* fall back */ }
  const c = document.createElement('canvas'); c.width = W; c.height = H;
  const ctx = c.getContext('2d')!; const k = o.colors;
  ctx.fillStyle = k.bg; ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = k.accent; ctx.globalAlpha = 0.55; ctx.lineWidth = 3; ctx.strokeRect(36, 36, W - 72, H - 72);
  ctx.globalAlpha = 0.25; ctx.strokeRect(52, 52, W - 104, H - 104); ctx.globalAlpha = 1;
  const logo = await loadImage('./icon.svg'); if (logo) ctx.drawImage(logo, W / 2 - 55, 92, 110, 110);
  const font = (px: number, w = 600) => (o.lang === 'ur' ? `${px}px "Noto Nastaliq Urdu", serif` : o.lang === 'ar' ? `${w >= 600 ? 700 : 400} ${px + 4}px Amiri, serif` : `${w} ${px}px Inter, system-ui, sans-serif`);
  const dir = o.lang === 'en' ? 'ltr' : 'rtl';
  ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = k.accent; ctx.direction = dir; ctx.font = font(46); ctx.fillText(o.title, W / 2, 275);
  ctx.fillStyle = k.muted; ctx.direction = 'ltr'; ctx.font = '500 28px Inter, system-ui, sans-serif'; ctx.fillText(o.date, W / 2, 325);

  // 2x2 stat tiles
  const tw = 430, th = 180, gap = 30, x0 = (W - tw * 2 - gap) / 2, y0 = 375;
  o.stats.slice(0, 4).forEach((s, i) => {
    const x = x0 + (i % 2) * (tw + gap), y = y0 + Math.floor(i / 2) * (th + gap);
    ctx.fillStyle = k.surface; ctx.beginPath(); ctx.roundRect(x, y, tw, th, 28); ctx.fill();
    ctx.fillStyle = k.accent; ctx.direction = 'ltr'; ctx.font = '700 88px Inter, system-ui, sans-serif'; ctx.fillText(s.value, x + tw / 2, y + 102);
    ctx.fillStyle = k.muted; ctx.direction = dir; ctx.font = font(30, 500); ctx.fillText(s.label, x + tw / 2, y + 152);
  });

  // last 7 days
  const cy = y0 + th * 2 + gap + 60;
  ctx.fillStyle = k.muted; ctx.direction = dir; ctx.font = font(30, 500); ctx.fillText(o.weekTitle, W / 2, cy);
  const base = cy + 250, bw = 80, bgap = 30, bx = (W - (bw * 7 + bgap * 6)) / 2, max = Math.max(1, ...o.days.map((d) => d.v));
  o.days.forEach((d, i) => {
    const x = bx + i * (bw + bgap), h = Math.max(8, Math.round((d.v / max) * 150));
    ctx.globalAlpha = d.v ? 1 : 0.35; ctx.fillStyle = k.accent; ctx.beginPath(); ctx.roundRect(x, base - 50 - h, bw, h, 12); ctx.fill(); ctx.globalAlpha = 1;
    ctx.fillStyle = k.text; ctx.direction = 'ltr'; ctx.font = '600 24px Inter, system-ui, sans-serif'; if (d.v) ctx.fillText(d.text, x + bw / 2, base - 62 - h);
    ctx.fillStyle = k.muted; ctx.direction = dir; ctx.font = font(26, 500); ctx.fillText(d.label, x + bw / 2, base - 8);
  });

  // footer (same as the dua picture)
  const footerTop = H - 250;
  ctx.globalAlpha = 0.5; ctx.fillStyle = k.accent; ctx.fillRect(W / 2 - 60, footerTop + 6, 120, 3); ctx.globalAlpha = 1;
  ctx.fillStyle = k.text; ctx.direction = 'rtl'; ctx.font = '700 50px Amiri, serif'; ctx.fillText(o.appNameArabic, W / 2, footerTop + 80);
  ctx.direction = 'ltr'; ctx.font = '600 30px Inter, system-ui, sans-serif'; ctx.fillStyle = k.muted; ctx.fillText(`${o.appName} · Digital Tasbeeh`, W / 2, footerTop + 128);
  if (o.url) { ctx.fillStyle = k.accent; ctx.font = '600 34px Inter, system-ui, sans-serif'; ctx.fillText(o.url.replace(/^https?:\/\//, ''), W / 2, footerTop + 180); }
  return new Promise((res, rej) => c.toBlob((b) => (b ? res(b) : rej(new Error('image failed'))), 'image/png'));
}
