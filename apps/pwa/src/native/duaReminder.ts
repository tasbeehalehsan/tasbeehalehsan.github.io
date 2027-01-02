/**
 * Dua of the Day reminder (Android app only). A local notification scheduled on the phone for the next 30 days:
 * no server, no push service. Collapsed it shows the start of the meaning; expanded it shows Arabic, meaning and source.
 * Tapping it opens today's dua. Scheduled only when notification permission was already given (never a surprise prompt).
 */
import { Capacitor } from '@capacitor/core';
import { DUAS } from '@misbaha/content';
import { dayNumber, duaIndexForDay } from '@misbaha/core';
import type { Settings } from '@misbaha/core';
import { computeDay, localYMD } from '@misbaha/prayer';
import { configOf, placeOf } from '../data/prayerHelpers';
import { withTimeout } from './adhan';

const CHANNEL = 'dua';
const DAYS_AHEAD = 30;
export const DUA_ID_BASE = 1000;
export const DUA_ID_LIMIT = 2000;
/** Minutes after Maghrib. */
export const AFTER_MAGHRIB_MIN = 15;

export interface ReminderTexts { title: string; channel: string }

/** Wrapped in a plain object on purpose: never return a Capacitor plugin object from an async function (see adhan.ts). */
async function plugin() {
  const { LocalNotifications } = await import('@capacitor/local-notifications');
  return { LN: LocalNotifications };
}

const clip = (s: string, n: number) => (s.length <= n ? s : `${s.slice(0, n).replace(/\s+\S*$/, '')}…`);

/** The moment to remind on a given calendar day (pure, so it can be tested). */
export function reminderTime(s: Settings, y: number, m: number, d: number): Date {
  if (s.duaReminderMode === 'fixed') {
    const [hh, mm] = s.duaReminderTime.split(':').map((x) => Number(x));
    return new Date(y, m - 1, d, Number.isFinite(hh) ? hh : 19, Number.isFinite(mm) ? mm : 0, 0, 0);
  }
  const at = computeDay(placeOf(s), configOf(s), y, m, d).times.maghrib;
  return new Date(at.getTime() + AFTER_MAGHRIB_MIN * 60000);
}

export interface PlannedReminder { id: number; at: Date; duaId: string; title: string; body: string; largeBody: string }

export function planReminders(s: Settings, texts: ReminderTexts, now: Date): PlannedReminder[] {
  const base = localYMD(s.location.tz, now);
  const out: PlannedReminder[] = [];
  for (let i = 0; i < DAYS_AHEAD; i++) {
    const dt = new Date(Date.UTC(base.y, base.m - 1, base.d + i));
    const y = dt.getUTCFullYear(), m = dt.getUTCMonth() + 1, d = dt.getUTCDate();
    const at = reminderTime(s, y, m, d);
    if (at.getTime() <= now.getTime() + 5000) continue;
    const dua = DUAS[duaIndexForDay(DUAS.length, dayNumber(y, m, d))];
    const meaning = s.language === 'ur' ? dua.ur : s.language === 'ar' ? dua.arabic : dua.en;
    out.push({ id: DUA_ID_BASE + i, at, duaId: dua.id, title: texts.title, body: clip(meaning, 90), largeBody: `${dua.arabic}\n\n${s.language === 'ur' ? dua.ur : dua.en}\n\n${dua.ref}` });
  }
  return out;
}

async function cancelReminders(): Promise<void> {
  const { LN } = await plugin();
  const pending = await LN.getPending();
  const mine = pending.notifications.filter((x) => x.id >= DUA_ID_BASE && x.id < DUA_ID_LIMIT);
  if (mine.length) await LN.cancel({ notifications: mine });
}

/** (Re)builds the reminders. Returns how many were scheduled. */
export async function scheduleDuaReminders(s: Settings, texts: ReminderTexts, now = new Date()): Promise<number> {
  if (!Capacitor.isNativePlatform()) return 0;
  return withTimeout((async () => {
    const { LN } = await plugin();
    await cancelReminders();
    if (!s.duaReminder) return 0;
    if ((await LN.checkPermissions()).display !== 'granted') return 0;
    await LN.createChannel({ id: CHANNEL, name: texts.channel, importance: 4, visibility: 1, vibration: true });
    const exact = (await LN.checkExactNotificationSetting()).exact_alarm === 'granted';
    const list = planReminders(s, texts, now);
    if (list.length) {
      await LN.schedule({ notifications: list.map((r) => ({
        id: r.id, title: r.title, body: r.body, largeBody: r.largeBody, summaryText: texts.title, channelId: CHANNEL, smallIcon: 'ic_stat_adhan',
        isExactNotification: exact, schedule: { at: r.at, allowWhileIdle: true }, extra: { kind: 'dua', duaId: r.duaId },
      })) });
    }
    return list.length;
  })());
}

/** Calls back when the user taps a Dua of the Day reminder. Returns a function that stops listening. */
export async function onReminderTap(cb: () => void): Promise<() => void> {
  if (!Capacitor.isNativePlatform()) return () => {};
  const { LN } = await plugin();
  const box = { handle: await LN.addListener('localNotificationActionPerformed', (e) => { if (e.notification.extra?.kind === 'dua') cb(); }) };
  return () => { void box.handle.remove(); };
}
