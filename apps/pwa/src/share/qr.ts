import qrcode from 'qrcode-generator';

/** Builds the QR code on the phone from the link. Nothing is sent anywhere. */
export function qrMatrix(text: string): boolean[][] {
  const qr = qrcode(0, 'M');
  qr.addData(text);
  qr.make();
  const n = qr.getModuleCount();
  return Array.from({ length: n }, (_, r) => Array.from({ length: n }, (_, c) => qr.isDark(r, c)));
}

/** One SVG path for all dark squares. Add a 4-square quiet zone around it (viewBox = size + 8). */
export function qrPath(m: boolean[][], quiet = 4): string {
  let d = '';
  m.forEach((row, r) => row.forEach((dark, c) => { if (dark) d += `M${c + quiet} ${r + quiet}h1v1h-1z`; }));
  return d;
}

/** A shareable PNG: the code on a white card, with the app name above and a line below. */
export async function renderQrImage(o: { url: string; title: string; caption: string; colors: { bg: string; accent: string; text: string; muted: string } }): Promise<Blob> {
  const W = 1080, H = 1350;
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
  const g = cv.getContext('2d')!;
  g.fillStyle = o.colors.bg; g.fillRect(0, 0, W, H);
  g.textAlign = 'center';
  g.fillStyle = o.colors.accent; g.font = '700 64px Inter, system-ui, sans-serif'; g.fillText(o.title, W / 2, 170);
  const m = qrMatrix(o.url), q = 4, total = m.length + q * 2, card = 840, cx = (W - card) / 2, cy = 260;
  g.fillStyle = '#FFFFFF'; g.beginPath(); g.roundRect(cx, cy, card, card, 36); g.fill();
  const cell = Math.floor((card - 80) / total), size = cell * total, ox = cx + (card - size) / 2, oy = cy + (card - size) / 2;
  g.fillStyle = '#0A1A22';
  m.forEach((row, r) => row.forEach((dark, c) => { if (dark) g.fillRect(ox + (c + q) * cell, oy + (r + q) * cell, cell, cell); }));
  g.fillStyle = o.colors.text; g.font = '500 44px Inter, system-ui, sans-serif'; g.fillText(o.caption, W / 2, cy + card + 110);
  g.fillStyle = o.colors.muted; g.font = '400 34px Inter, system-ui, sans-serif'; g.fillText(o.url.replace(/^https?:\/\//, ''), W / 2, cy + card + 170);
  return new Promise((res, rej) => cv.toBlob((b) => (b ? res(b) : rej(new Error('no picture'))), 'image/png'));
}
