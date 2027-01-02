/** The Android back button. Wrapped so the plugin object is never returned from an async function (see adhan.ts). */
import { Capacitor } from '@capacitor/core';

async function plugin() {
  const { App } = await import('@capacitor/app');
  return { A: App };
}

export async function exitApp(): Promise<void> {
  if (!Capacitor.isNativePlatform()) return;
  const { A } = await plugin();
  await A.exitApp();
}

/** Listens for the Android back button. The handler decides everything (close a sheet, go home, show the summary, leave). */
export async function onBackButton(cb: () => void): Promise<() => void> {
  if (!Capacitor.isNativePlatform()) return () => {};
  const { A } = await plugin();
  const box = { handle: await A.addListener('backButton', () => cb()) };
  return () => { void box.handle.remove(); };
}
