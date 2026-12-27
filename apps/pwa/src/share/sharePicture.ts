import { Capacitor } from '@capacitor/core';

export type ShareResult = 'shared' | 'saved';

const blobToBase64 = (blob: Blob) =>
  new Promise<string>((res, rej) => {
    const r = new FileReader();
    r.onload = () => res(String(r.result).split(',')[1] ?? '');
    r.onerror = () => rej(r.error);
    r.readAsDataURL(blob);
  });

/**
 * Shares a picture plus text through the phone's own share sheet.
 * Android app: writes the picture to the app's cache and shares the file (the web share API cannot send files inside the app).
 * Browser: navigator.share with a file; if the browser cannot, saves the picture and copies the text.
 * Throws an AbortError-named error when the user simply closes the sheet.
 */
export async function sharePicture(o: { blob: Blob; filename: string; text: string; title: string }): Promise<ShareResult> {
  if (Capacitor.isNativePlatform()) {
    const { Filesystem, Directory } = await import('@capacitor/filesystem');
    const { Share } = await import('@capacitor/share');
    const written = await Filesystem.writeFile({ path: o.filename, data: await blobToBase64(o.blob), directory: Directory.Cache });
    try {
      await Share.share({ title: o.title, text: o.text, files: [written.uri], dialogTitle: o.title });
    } catch (e) {
      // closing the sheet rejects with "Share canceled"
      if (/cancel/i.test(String((e as Error)?.message ?? e))) { const a = new Error('cancelled'); a.name = 'AbortError'; throw a; }
      throw e;
    }
    return 'shared';
  }
  const file = new File([o.blob], o.filename, { type: 'image/png' });
  const data: ShareData = { files: [file], text: o.text, title: o.title };
  if (navigator.canShare?.(data)) { await navigator.share(data); return 'shared'; }
  const a = document.createElement('a'); a.href = URL.createObjectURL(o.blob); a.download = o.filename; document.body.appendChild(a); a.click(); a.remove();
  try { await navigator.clipboard.writeText(o.text); } catch { /* ignore */ }
  return 'saved';
}

/** Colours of the current theme, for drawing pictures on a canvas. */
export function themeColors() {
  const cs = getComputedStyle(document.documentElement);
  const v = (n: string) => cs.getPropertyValue(n).trim();
  return { bg: v('--bg') || '#0B1F2A', surface: v('--surface') || '#12303D', accent: v('--accent') || '#E0B24F', text: v('--text') || '#EAF2EF', muted: v('--muted') || '#9DB3B0' };
}
