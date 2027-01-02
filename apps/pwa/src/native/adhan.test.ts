import { describe, expect, it, vi } from 'vitest';
import { DEFAULT_SETTINGS } from '@misbaha/core';

const scheduled: any[] = [];
const cancelled: any[] = [];
let exactState = 'denied';
vi.mock('@capacitor/core', () => ({ Capacitor: { isNativePlatform: () => true } }));
vi.mock('@capacitor/local-notifications', () => ({
  LocalNotifications: {
    checkPermissions: async () => ({ display: 'granted' }),
    requestPermissions: async () => ({ display: 'granted' }),
    getPending: async () => ({ notifications: [{ id: 99 }, { id: 1005 }] }),
    cancel: async (x: any) => { cancelled.push(x); },
    createChannel: async () => {},
    checkExactNotificationSetting: async () => ({ exact_alarm: exactState }),
    schedule: async (x: any) => { scheduled.push(...x.notifications); },
  },
}));
import { scheduleAdhanAlerts } from './adhan';

const texts = { title: (p: string) => p, body: 'time', channel: 'Prayer times', testTitle: 'Test', testBody: 'ok' };

describe('prayer alerts', () => {
  it('does nothing when switched off, and clears old alerts', async () => {
    scheduled.length = 0;
    expect(await scheduleAdhanAlerts({ ...DEFAULT_SETTINGS, adhanAlerts: false }, texts, new Date('2026-12-26T08:00:00Z'))).toBe(0);
    expect(scheduled.length).toBe(0);
    expect(cancelled.length).toBeGreaterThan(0);
    // the Dua of the Day reminders (ids 1000 and up) are not ours to cancel
    expect(cancelled.flatMap((c: any) => c.notifications).map((x: any) => x.id)).toEqual([99]);
  });
  it('schedules 5 prayers a day for 30 days, none in the past, no sunrise, unique ids', async () => {
    scheduled.length = 0;
    const now = new Date('2026-12-26T08:00:00Z'); // 12:00 in Dubai
    const n = await scheduleAdhanAlerts({ ...DEFAULT_SETTINGS, adhanAlerts: true }, texts, now);
    expect(n).toBe(scheduled.length);
    // today's Fajr already passed at 12:00 local; the rest of the week is complete
    expect(n).toBeGreaterThanOrEqual(29 * 5 + 3);
    expect(n).toBeLessThanOrEqual(150);
    expect(scheduled.every((x) => x.schedule.at.getTime() > now.getTime())).toBe(true);
    expect(scheduled.some((x) => x.title === 'sunrise')).toBe(false);
    expect(new Set(scheduled.map((x) => x.id)).size).toBe(scheduled.length);
    const sorted = [...scheduled].sort((a, b) => a.schedule.at - b.schedule.at);
    expect(sorted[0].title).toBe('dhuhr'); // Dubai 26 Dec: Dhuhr is about 12:18, just after the 12:00 start
  });
  it('asks for exact alarms only when the phone already allows them (otherwise the plugin would wait on a system screen)', async () => {
    const now = new Date('2026-12-26T08:00:00Z');
    scheduled.length = 0; exactState = 'denied';
    await scheduleAdhanAlerts({ ...DEFAULT_SETTINGS, adhanAlerts: true }, texts, now);
    expect(scheduled.length).toBeGreaterThan(0);
    expect(scheduled.every((x) => x.isExactNotification === false)).toBe(true);
    scheduled.length = 0; exactState = 'granted';
    await scheduleAdhanAlerts({ ...DEFAULT_SETTINGS, adhanAlerts: true }, texts, now);
    expect(scheduled.every((x) => x.isExactNotification === true)).toBe(true);
  });
});
