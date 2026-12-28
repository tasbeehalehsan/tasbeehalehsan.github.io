import type { CapacitorConfig } from '@capacitor/cli';

/**
 * Android wrapper settings. The web app (dist/) is bundled inside the APK, so the app works fully offline
 * and makes no network calls. appId is the permanent Google Play package name: decide it BEFORE the first
 * upload to Play, it cannot be changed afterwards.
 */
const config: CapacitorConfig = {
  appId: 'app.tasbeehalehsan',
  appName: 'Tasbeeh Al-Ehsan',
  webDir: 'dist',
  android: { backgroundColor: '#0B1F2A' },
  plugins: {
    // The app draws under the status bar; the page adds the space itself from these values
    SystemBars: { insetsHandling: 'css' },
    LocalNotifications: { iconColor: '#E0B24F', smallIcon: 'ic_stat_adhan' },
  },
};
export default config;
