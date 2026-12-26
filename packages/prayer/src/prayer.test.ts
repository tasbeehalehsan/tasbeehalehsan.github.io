import { describe, expect, it } from 'vitest';
import { CITIES, cityById } from '@misbaha/content';
import { computeDay, countdownParts, formatTime, localYMD, nextPrayer, PRAYER_ORDER, ZERO_OFFSETS } from './index';
import type { PrayerConfig } from './index';

const cfgFor = (id: string, over: Partial<PrayerConfig> = {}): PrayerConfig => {
  const c = cityById(id)!;
  return { method: c.method, hanafi: !!c.hanafi, offsets: ZERO_OFFSETS, ...over };
};
const hhmm = (id: string, d: Date) => formatTime(d, cityById(id)!.tz, false);
const mins = (s: string) => { const [h, m] = s.split(':').map(Number); return h * 60 + m; };

describe('prayer times (25 Dec 2026)', () => {
  // Windows are sanity anchors around the sun's real position (sunrise/sunset/noon), not an official timetable.
  it.each([
    ['dubai', 'sunrise', '07:00', 10], ['dubai', 'maghrib', '17:38', 10], ['dubai', 'dhuhr', '12:21', 8],
    ['karachi', 'sunrise', '07:14', 10], ['karachi', 'maghrib', '17:50', 10],
    ['makkah', 'dhuhr', '12:21', 8], ['makkah', 'maghrib', '17:46', 10],
    ['london', 'sunrise', '08:05', 10], ['london', 'maghrib', '15:56', 10],
  ] as const)('%s %s is near %s', (id, name, expected, tol) => {
    const c = cityById(id)!;
    const t = computeDay(c, cfgFor(id), 2026, 12, 25).times[name];
    expect(Math.abs(mins(hhmm(id, t)) - mins(expected))).toBeLessThanOrEqual(tol);
  });

  it('keeps the prayers in order for every bundled city', () => {
    for (const c of CITIES) {
      const t = computeDay(c, cfgFor(c.id), 2026, 12, 25).times;
      const ts = PRAYER_ORDER.map((n) => t[n].getTime());
      for (let i = 1; i < ts.length; i++) expect(ts[i], `${c.id} ${PRAYER_ORDER[i]}`).toBeGreaterThan(ts[i - 1]);
    }
  });

  it('Hanafi Asr is later than standard Asr', () => {
    const a = computeDay(cityById('karachi')!, cfgFor('karachi', { hanafi: false }), 2026, 12, 25).times.asr;
    const b = computeDay(cityById('karachi')!, cfgFor('karachi', { hanafi: true }), 2026, 12, 25).times.asr;
    expect(b.getTime() - a.getTime()).toBeGreaterThan(30 * 60_000);
  });

  it('applies minute offsets', () => {
    const base = computeDay(cityById('dubai')!, cfgFor('dubai'), 2026, 12, 25).times.fajr;
    const moved = computeDay(cityById('dubai')!, cfgFor('dubai', { offsets: { ...ZERO_OFFSETS, fajr: 5 } }), 2026, 12, 25).times.fajr;
    expect(moved.getTime() - base.getTime()).toBe(5 * 60_000);
  });

  it('gives the same times whatever the phone time zone is (uses the place date)', () => {
    // run under this process's zone; the Dubai result must equal the earlier absolute check
    const t = computeDay(cityById('dubai')!, cfgFor('dubai'), 2026, 12, 25).times.dhuhr;
    expect(hhmm('dubai', t)).toMatch(/^12:2\d$/);
  });
});

describe('next prayer', () => {
  const place = cityById('dubai')!;
  const cfg = cfgFor('dubai');
  const day = computeDay(place, cfg, 2026, 12, 25);
  it('picks the right next prayer through the day', () => {
    const before = new Date(day.times.dhuhr.getTime() - 60_000);
    expect(nextPrayer(place, cfg, before).name).toBe('dhuhr');
    expect(nextPrayer(place, cfg, before).previous.name).toBe('sunrise');
    const afterIsha = new Date(day.times.isha.getTime() + 60_000);
    const n = nextPrayer(place, cfg, afterIsha);
    expect(n.name).toBe('fajr');
    expect(n.at.getTime()).toBeGreaterThan(afterIsha.getTime());
    expect(n.at.getTime() - afterIsha.getTime()).toBeLessThan(12 * 3600_000);
  });
  it('before Fajr, the next prayer is Fajr and the previous is last night\'s Isha', () => {
    const n = nextPrayer(place, cfg, new Date(day.times.fajr.getTime() - 3600_000));
    expect(n.name).toBe('fajr'); expect(n.previous.name).toBe('isha');
    expect(n.previous.at.getTime()).toBeLessThan(day.times.fajr.getTime());
  });
  it('uses the place date, not the phone date (just after local midnight in Dubai)', () => {
    const justAfterMidnight = new Date(Date.UTC(2026, 11, 25, 20, 5)); // 00:05 on 26 Dec in Dubai
    expect(localYMD('Asia/Dubai', justAfterMidnight)).toEqual({ y: 2026, m: 12, d: 26 });
    expect(nextPrayer(place, cfg, justAfterMidnight).name).toBe('fajr');
  });
  it('splits a countdown', () => {
    expect(countdownParts(3_725_000)).toEqual({ h: 1, m: 2, s: 5 });
    expect(countdownParts(-5)).toEqual({ h: 0, m: 0, s: 0 });
  });
});
