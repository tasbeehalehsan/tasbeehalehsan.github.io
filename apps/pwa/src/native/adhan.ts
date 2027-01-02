/**
 * Prayer-time alerts for the Android app. Everything is scheduled on the phone with local notifications:
 * no server, no push service, no keys. In a browser or on iPhone this file does nothing.
 * We schedule the next 30 days; the app re-schedules every time it opens or a related setting changes.
 */
import { Capacitor } from '@capacitor/core';
import { computeDay, localYMD, PRAYER_ORDER, type PrayerName } from '@misbaha/prayer';
import type { Settings } from '@misbaha/core';
import { configOf, placeOf } from '../data/prayerHelpers';
import { APP_VERSION } from '../version';

/** What the last scheduling attempt did, shown on the Prayer screen so problems are visible instead of silent. */
export interface AlertStatus { count: number; error?: string; exact?: boolean }
let status: AlertStatus | null = null;
const listeners = new Set<() => void>();
export const getAlertStatus = () => status;
export const onAlertStatus = (cb: () => void) => { listeners.add(cb); return () => { listeners.delete(cb); }; };
let exactNow: boolean | undefined;
const setStatus = (s: AlertStatus) => { status = { ...s, exact: exactNow }; listeners.forEach((f) => f()); };
const msg = (e: unknown) => String((e as Error)?.message ?? e).slice(0, 120);
const withTimeout = <T,>(p: Promise<T>, ms = 20000): Promise<T> =>
  Promise.race([p, new Promise<T>((_, rej) => setTimeout(() => rej(new Error('no answer from the phone')), ms))]);

export const isNativeApp = (): boolean => Capacitor.isNativePlatform();

const CHANNEL = 'adhan';
const DAYS_AHEAD = 30;
/** Prayer alert ids are below this; the Dua of the Day reminders use 1000 and up, so each can be rebuilt without touching the other. */
export const PRAYER_ID_LIMIT = 1000;
/** sunrise is not a prayer, so it gets no alert */
const ALERT_PRAYERS: PrayerName[] = PRAYER_ORDER.filter((p) => p !== 'sunrise');

export interface AlertTexts { title: (p: PrayerName) => string; body: string; channel: string; testTitle: string; testBody: string }

/**
 * The plugin object is wrapped in a plain object on purpose. Returning or awaiting a Capacitor plugin object directly
 * makes JavaScript ask it for a "then" method, which on the phone is sent to the native side and never answers.
 * (That was why every alert action hung with "no answer from the phone".)
 */
async function plugin() {
  const { LocalNotifications } = await import('@capacitor/local-notifications');
  return { LN: LocalNotifications };
}

/** Asks the phone for permission. Returns true if alerts may be shown. */
export async function requestAlertPermission(): Promise<boolean> {
  if (!isNativeApp()) return false;
  const { LN } = await plugin();
  const cur = await LN.checkPermissions();
  if (cur.display === 'granted') return true;
  const ok = (await LN.requestPermissions()).display === 'granted';
  return ok;
}

/**
 * Android 12+ keeps "exact alarms" off by default. When they are off we must NOT ask the plugin for exact alarms:
 * it would open a system screen and wait for the user, and the call never finishes if that screen does not show.
 * So we schedule approximate alerts (they can be a few minutes late) and let the user allow exact timing with a button.
 */
export async function exactAlarmsAllowed(): Promise<boolean> {
  try {
    const { LN } = await plugin();
    return (await withTimeout(LN.checkExactNotificationSetting(), 5000)).exact_alarm === 'granted';
  } catch { return false; }
}

/** Opens the phone's "Alarms & reminders" switch for this app. Resolves when the user comes back (or never, if the phone has no such screen). */
export async function requestExactAlarms(): Promise<void> {
  const { LN } = await plugin();
  await LN.changeExactNotificationSetting();
}

export async function cancelAdhanAlerts(): Promise<void> {
  if (!isNativeApp()) return;
  const { LN } = await plugin();
  const pending = await LN.getPending();
  const mine = pending.notifications.filter((x) => x.id < PRAYER_ID_LIMIT);
  if (mine.length) await LN.cancel({ notifications: mine });
}

/** (Re)builds the schedule from the current settings. Safe to call often. */
async function scheduleInner(s: Settings, texts: AlertTexts, now: Date): Promise<number> {
  if (!isNativeApp()) return 0;
  const { LN } = await plugin();
  await cancelAdhanAlerts();
  if (!s.adhanAlerts) return 0;
  await LN.createChannel({ id: CHANNEL, name: texts.channel, importance: 5, visibility: 1, vibration: true, lights: true });

  const exact = await exactAlarmsAllowed();
  exactNow = exact;
  const place = placeOf(s), cfg = configOf(s);
  const base = localYMD(place.tz, now);
  const notifications: { id: number; title: string; body: string; channelId: string; smallIcon: string; isExactNotification: boolean; schedule: { at: Date; allowWhileIdle: boolean } }[] = [];
  for (let i = 0; i < DAYS_AHEAD; i++) {
    // calendar maths on a UTC date so month ends roll over correctly
    const dt = new Date(Date.UTC(base.y, base.m - 1, base.d + i));
    const day = computeDay(place, cfg, dt.getUTCFullYear(), dt.getUTCMonth() + 1, dt.getUTCDate());
    ALERT_PRAYERS.forEach((p, k) => {
      const at = day.times[p];
      if (at.getTime() <= now.getTime() + 5000) return;
      notifications.push({ id: i * 10 + k + 1, title: texts.title(p), body: texts.body, channelId: CHANNEL, smallIcon: 'ic_stat_adhan', isExactNotification: exact, schedule: { at, allowWhileIdle: true } });
    });
  }
  if (notifications.length) await LN.schedule({ notifications });
  return notifications.length;
}

export async function scheduleAdhanAlerts(s: Settings, texts: AlertTexts, now = new Date()): Promise<number> {
  try {
    const n = await withTimeout(scheduleInner(s, texts, now));
    setStatus({ count: n });
    return n;
  } catch (e) {
    setStatus({ count: 0, error: msg(e) });
    throw e;
  }
}

/** Shows one alert about 10 seconds from now, so the user can check that notifications reach them. */
export async function sendTestAlert(texts: AlertTexts): Promise<void> {
  const { LN } = await plugin();
  await LN.createChannel({ id: CHANNEL, name: texts.channel, importance: 5, visibility: 1, vibration: true, lights: true });
  await LN.schedule({ notifications: [{ id: 9999, title: texts.testTitle, body: texts.testBody, channelId: CHANNEL, smallIcon: 'ic_stat_adhan', isExactNotification: await exactAlarmsAllowed(), schedule: { at: new Date(Date.now() + 10000), allowWhileIdle: true } }] });
}

/**
 * Step-by-step check of the phone's notification plugin. Every step has its own short time limit and is reported with
 * how long it took, so a step that never answers is named instead of the whole thing silently hanging.
 */
export async function runAlertDiagnostics(onLine: (line: string) => void): Promise<void> {
  const t0 = Date.now();
  const log = (l: string) => onLine(`${String(Date.now() - t0).padStart(5)} ms  ${l}`);
  log(`app v${APP_VERSION}, platform ${Capacitor.getPlatform()}, native ${Capacitor.isNativePlatform()}`);
  log(`plugin registered: ${Capacitor.isPluginAvailable('LocalNotifications')}`);
  const step = async (name: string, fn: () => Promise<unknown>, ms = 6000) => {
    log(`${name} ...`);
    try { log(`${name} OK ${JSON.stringify(await withTimeout(fn(), ms))}`); }
    catch (e) { log(`${name} FAILED: ${msg(e)}`); }
  };
  let box: Awaited<ReturnType<typeof plugin>> | undefined;
  await step('load plugin code', async () => { box = await plugin(); return 'loaded'; });
  if (!box) return;
  const ln = box.LN;
  await step('control: Share.canShare', async () => { const { Share } = await import('@capacitor/share'); return Share.canShare(); });
  await step('checkPermissions', () => ln.checkPermissions());
  await step('checkExactNotificationSetting', () => ln.checkExactNotificationSetting());
  await step('createChannel', async () => { await ln.createChannel({ id: CHANNEL, name: 'Prayer alerts', importance: 5, visibility: 1, vibration: true, lights: true }); return 'done'; });
  await step('listChannels', () => ln.listChannels());
  await step('getPending', () => ln.getPending());
  log('finished');
}

export { msg as alertErrorText, withTimeout };
