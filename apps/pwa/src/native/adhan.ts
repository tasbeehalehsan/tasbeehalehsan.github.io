/**
 * Prayer-time alerts for the Android app. Everything is scheduled on the phone with local notifications:
 * no server, no push service, no keys. In a browser or on iPhone this file does nothing.
 * We schedule the next 7 days; the app re-schedules every time it opens or a related setting changes.
 */
import { Capacitor } from '@capacitor/core';
import { computeDay, localYMD, PRAYER_ORDER, type PrayerName } from '@misbaha/prayer';
import type { Settings } from '@misbaha/core';
import { configOf, placeOf } from '../data/prayerHelpers';

export const isNativeApp = (): boolean => Capacitor.isNativePlatform();

const CHANNEL = 'adhan';
const DAYS_AHEAD = 7;
/** sunrise is not a prayer, so it gets no alert */
const ALERT_PRAYERS: PrayerName[] = PRAYER_ORDER.filter((p) => p !== 'sunrise');

export interface AlertTexts { title: (p: PrayerName) => string; body: string; channel: string }

async function plugin() {
  return (await import('@capacitor/local-notifications')).LocalNotifications;
}

/** Asks the phone for permission. Returns true if alerts may be shown. */
export async function requestAlertPermission(): Promise<boolean> {
  if (!isNativeApp()) return false;
  const LN = await plugin();
  const cur = await LN.checkPermissions();
  if (cur.display === 'granted') return true;
  const ok = (await LN.requestPermissions()).display === 'granted';
  return ok;
}

/** Android 12+ may keep exact alarms off by default. Without it alerts can be a few minutes late, so we send the user to the switch once. */
export async function ensureExactAlarms(): Promise<void> {
  if (!isNativeApp()) return;
  try {
    const LN = await plugin();
    const st = await LN.checkExactNotificationSetting();
    if (st.exact_alarm !== 'granted') await LN.changeExactNotificationSetting();
  } catch { /* older Android: nothing to do */ }
}

export async function cancelAdhanAlerts(): Promise<void> {
  if (!isNativeApp()) return;
  const LN = await plugin();
  const pending = await LN.getPending();
  if (pending.notifications.length) await LN.cancel({ notifications: pending.notifications });
}

/** (Re)builds the schedule from the current settings. Safe to call often. */
export async function scheduleAdhanAlerts(s: Settings, texts: AlertTexts, now = new Date()): Promise<number> {
  if (!isNativeApp()) return 0;
  const LN = await plugin();
  await cancelAdhanAlerts();
  if (!s.adhanAlerts) return 0;
  await LN.createChannel({ id: CHANNEL, name: texts.channel, importance: 5, visibility: 1, vibration: true, lights: true });

  const place = placeOf(s), cfg = configOf(s);
  const base = localYMD(place.tz, now);
  const notifications: { id: number; title: string; body: string; channelId: string; schedule: { at: Date; allowWhileIdle: boolean } }[] = [];
  for (let i = 0; i < DAYS_AHEAD; i++) {
    // calendar maths on a UTC date so month ends roll over correctly
    const dt = new Date(Date.UTC(base.y, base.m - 1, base.d + i));
    const day = computeDay(place, cfg, dt.getUTCFullYear(), dt.getUTCMonth() + 1, dt.getUTCDate());
    ALERT_PRAYERS.forEach((p, k) => {
      const at = day.times[p];
      if (at.getTime() <= now.getTime() + 5000) return;
      notifications.push({ id: i * 10 + k + 1, title: texts.title(p), body: texts.body, channelId: CHANNEL, schedule: { at, allowWhileIdle: true } });
    });
  }
  if (notifications.length) await LN.schedule({ notifications });
  return notifications.length;
}
