import { describe, expect, it, vi } from 'vitest';
import { DEFAULT_SETTINGS } from '@misbaha/core';
import { computeDay } from '@misbaha/prayer';
import { configOf, placeOf } from '../data/prayerHelpers';

vi.mock('@capacitor/core', () => ({ Capacitor: { isNativePlatform: () => true } }));
const scheduled: any[] = []; const cancelled: any[] = []; let perm = 'granted';
vi.mock('@capacitor/local-notifications', () => ({
  LocalNotifications: {
    checkPermissions: async () => ({ display: perm }),
    getPending: async () => ({ notifications: [{ id: 5 }, { id: 1003 }] }),
    cancel: async (x: any) => { cancelled.push(...x.notifications); },
    createChannel: async () => {},
    checkExactNotificationSetting: async () => ({ exact_alarm: 'denied' }),
    schedule: async (x: any) => { scheduled.push(...x.notifications); },
  },
}));
import { planReminders, reminderTime, scheduleDuaReminders, AFTER_MAGHRIB_MIN } from './duaReminder';

const texts = { title: 'Dua of the Day', channel: 'Dua reminders' };
const now = new Date('2027-01-02T08:00:00Z'); // noon in Dubai

describe('Dua of the Day reminder', () => {
  it('defaults to after Maghrib: the prayer time plus a short gap', () => {
    const mag = computeDay(placeOf(DEFAULT_SETTINGS), configOf(DEFAULT_SETTINGS), 2027, 1, 2).times.maghrib;
    expect(reminderTime(DEFAULT_SETTINGS, 2027, 1, 2).getTime() - mag.getTime()).toBe(AFTER_MAGHRIB_MIN * 60000);
  });
  it('fixed mode uses the chosen clock time', () => {
    const at = reminderTime({ ...DEFAULT_SETTINGS, duaReminderMode: 'fixed', duaReminderTime: '06:30' }, 2027, 1, 2);
    expect([at.getHours(), at.getMinutes()]).toEqual([6, 30]);
  });
  it('plans 30 days ahead with unique ids in the 1000 range, skipping times already past', () => {
    const list = planReminders(DEFAULT_SETTINGS, texts, now);
    expect(list.length).toBeGreaterThanOrEqual(29);
    expect(list.length).toBeLessThanOrEqual(30);
    expect(new Set(list.map((r) => r.id)).size).toBe(list.length);
    expect(list.every((r) => r.id >= 1000 && r.id < 2000 && r.at.getTime() > now.getTime())).toBe(true);
    expect(list[0].largeBody).toContain('\n\n');
    expect(list[0].body.length).toBeLessThanOrEqual(92);
  });
  it('schedules only with permission already granted, cancels only its own ids, and does nothing when off', async () => {
    scheduled.length = 0; cancelled.length = 0; perm = 'denied';
    expect(await scheduleDuaReminders(DEFAULT_SETTINGS, texts, now)).toBe(0);
    expect(scheduled.length).toBe(0);
    perm = 'granted'; cancelled.length = 0;
    expect(await scheduleDuaReminders(DEFAULT_SETTINGS, texts, now)).toBeGreaterThan(20);
    expect(cancelled.map((c) => c.id)).toEqual([1003]);
    scheduled.length = 0;
    expect(await scheduleDuaReminders({ ...DEFAULT_SETTINGS, duaReminder: false }, texts, now)).toBe(0);
    expect(scheduled.length).toBe(0);
  });
});
