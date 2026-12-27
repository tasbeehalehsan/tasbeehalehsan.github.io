import { Capacitor, SystemBars, SystemBarsStyle } from '@capacitor/core';

/** Android app: dark theme needs light status-bar icons, the light theme (Sandstone) needs dark ones. */
export function setSystemBarStyle(darkBackground: boolean): void {
  if (!Capacitor.isNativePlatform()) return;
  SystemBars.setStyle({ style: darkBackground ? SystemBarsStyle.Dark : SystemBarsStyle.Light }).catch(() => {});
}
