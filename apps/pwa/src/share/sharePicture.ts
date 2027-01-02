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

/** Shares plain text (for example the app link) through the phone's share sheet; falls back to copying. Returns what happened. */
export async function shareText(o: { text: string; title: string }): Promise<'shared' | 'copied'> {
  if (Capacitor.isNativePlatform()) {
    const { Share } = await import('@capacitor/share');
    try { await Share.share({ title: o.title, text: o.text, dialogTitle: o.title }); }
    catch (e) {
      if (/cancel/i.test(String((e as Error)?.message ?? e))) { const a = new Error('cancelled'); a.name = 'AbortError'; throw a; }
      throw e;
    }
    return 'shared';
  }
  if (navigator.share) { await navigator.share({ text: o.text, title: o.title }); return 'shared'; }
  await navigator.clipboard.writeText(o.text);
  return 'copied';
}

/** Saves a picture. Android app: into the phone's Documents folder. Browser: a normal download. Returns where it went. */
export async function savePicture(blob: Blob, filename: string): Promise<string> {
  if (Capacitor.isNativePlatform()) {
    const { Filesystem, Directory } = await import('@capacitor/filesystem');
    const r = await Filesystem.writeFile({ path: filename, data: await blobToBase64(blob), directory: Directory.Documents, recursive: true });
    return r.uri;
  }
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = filename; document.body.appendChild(a); a.click(); a.remove();
  return filename;
}
