import { dayNumber, duaIndexForDay } from './dua';
import { hijriMonthName } from './hijri';
import { qiblaBearing, distanceToKaabaKm, angleDiff, norm360, cardinal, headingFromOrientation, smoothHeading } from './qibla';
import { describe, expect, it } from 'vitest';
import {
  allTimeTotal, countsByDay, weekCount, monthCount, totalsByTasbeeh, weekStartKey, DEFAULT_TASBEEHS, dayKey, effectiveEvents, justCompletedRound, lastUndoable,
  makeEvent, roundView, shouldShowSupportSheet, stateFor, streak, todayCount,
} from './index';
import type { CountEvent } from './index';

const DUBAI = 240;
const D = (iso: string) => Date.parse(iso);
const tap = (id: string, iso: string, tasbeeh = 'a'): CountEvent => ({ id, t: D(iso), tasbeehId: tasbeeh, kind: 'tap' });

describe('counter events', () => {
  it('counts taps, minus and reset per tasbeeh', () => {
    const ev = [tap('1', '2026-12-23T10:00:00Z'), tap('2', '2026-12-23T10:00:01Z'), tap('3', '2026-12-23T10:00:02Z', 'b')];
    expect(stateFor(ev, 'a')).toEqual({ round: 2, lifetime: 2 });
    ev.push({ id: '4', t: 0, tasbeehId: 'a', kind: 'minus' });
    expect(stateFor(ev, 'a')).toEqual({ round: 1, lifetime: 1 });
    ev.push({ id: '5', t: 0, tasbeehId: 'a', kind: 'reset' });
    expect(stateFor(ev, 'a')).toEqual({ round: 0, lifetime: 1 }); // reset keeps the lifetime total
  });
  it('never goes below zero', () => {
    const ev: CountEvent[] = [{ id: '1', t: 0, tasbeehId: 'a', kind: 'minus' }];
    expect(stateFor(ev, 'a')).toEqual({ round: 0, lifetime: 0 });
  });
  it('undo cancels the target event, including a reset', () => {
    const ev = [tap('1', '2026-12-23T10:00:00Z'), tap('2', '2026-12-23T10:00:01Z')];
    ev.push({ id: '3', t: 0, tasbeehId: 'a', kind: 'reset' });
    expect(stateFor(ev, 'a').round).toBe(0);
    ev.push({ id: '4', t: 0, tasbeehId: 'a', kind: 'undo', target: '3' });
    expect(stateFor(ev, 'a').round).toBe(2);
    expect(lastUndoable(ev)?.id).toBe('2');
    expect(effectiveEvents(ev).map((e) => e.id)).toEqual(['1', '2']);
  });
  it('can undo repeatedly back to empty', () => {
    let ev: CountEvent[] = [tap('1', '2026-12-23T10:00:00Z'), tap('2', '2026-12-23T10:00:01Z')];
    for (let i = 0; i < 2; i++) {
      const last = lastUndoable(ev)!;
      ev = [...ev, makeEvent(last.tasbeehId, 'undo', 5, last.id)];
    }
    expect(stateFor(ev, 'a').round).toBe(0);
    expect(lastUndoable(ev)).toBeUndefined();
  });
});

describe('rounds', () => {
  it('shows a full ring at completion and keeps counting rounds', () => {
    expect(roundView(0, { target: 33 })).toMatchObject({ position: 0, completedRounds: 0 });
    expect(roundView(27, { target: 33 })).toMatchObject({ position: 27, completedRounds: 0 });
    expect(roundView(33, { target: 33 })).toMatchObject({ position: 33, completedRounds: 1 });
    expect(roundView(34, { target: 33 })).toMatchObject({ position: 1, completedRounds: 1 });
    expect(justCompletedRound(33, 33)).toBe(true);
    expect(justCompletedRound(34, 33)).toBe(false);
    expect(justCompletedRound(0, 33)).toBe(false);
  });
});

describe('days and streaks (Dubai, UTC+4)', () => {
  it('assigns the local day, not the UTC day', () => {
    // 21:00 UTC on the 22nd is 01:00 on the 23rd in Dubai
    expect(dayKey(D('2026-12-22T21:00:00Z'), DUBAI)).toBe('2026-12-23');
    expect(dayKey(D('2026-12-22T19:59:00Z'), DUBAI)).toBe('2026-12-22');
  });
  it('computes streaks and keeps one alive until a day is missed', () => {
    const ev = ['2026-12-17', '2026-12-18', '2026-12-19', '2026-12-20', '2026-12-21', '2026-12-22', '2026-12-23']
      .map((d, i) => tap(String(i), `${d}T08:00:00Z`));
    const noon23 = D('2026-12-23T12:00:00Z');
    expect(streak(ev, noon23, DUBAI)).toBe(7);
    // next morning, nothing counted yet: still alive
    expect(streak(ev, D('2026-12-24T03:00:00Z'), DUBAI)).toBe(7);
    // two days later: broken
    expect(streak(ev, D('2026-12-25T08:00:00Z'), DUBAI)).toBe(0);
  });
  it('counts today and all-time totals', () => {
    const ev = [tap('1', '2026-12-22T08:00:00Z'), tap('2', '2026-12-23T08:00:00Z'), tap('3', '2026-12-23T08:00:05Z')];
    expect(todayCount(ev, D('2026-12-23T12:00:00Z'), DUBAI)).toBe(2);
    expect(allTimeTotal(ev)).toBe(3);
    expect(countsByDay(ev, DUBAI).size).toBe(2);
  });
});

describe('support sheet rules', () => {
  const base = { enabled: true, neverAsk: false, lastShownAt: null as number | null };
  const now = D('2026-12-30T10:00:00Z');
  it('is off when the master switch is off (ships off)', () => {
    expect(shouldShowSupportSheet({ ...base, enabled: false }, 30, now)).toBe(false);
  });
  it('needs a 7-day streak, respects Never ask, and waits 3 weeks', () => {
    expect(shouldShowSupportSheet(base, 6, now)).toBe(false);
    expect(shouldShowSupportSheet(base, 7, now)).toBe(true);
    expect(shouldShowSupportSheet({ ...base, neverAsk: true }, 7, now)).toBe(false);
    expect(shouldShowSupportSheet({ ...base, lastShownAt: now - 10 * 86400_000 }, 9, now)).toBe(false);
    expect(shouldShowSupportSheet({ ...base, lastShownAt: now - 22 * 86400_000 }, 9, now)).toBe(true);
  });
});

describe('weekly and monthly goals', () => {
  const ev = [
    tap('1', '2026-12-20T08:00:00Z'), // Sunday
    tap('2', '2026-12-21T08:00:00Z'), // Monday
    tap('3', '2026-12-23T08:00:00Z'), // Wednesday
    tap('4', '2026-12-23T08:00:05Z'),
    tap('5', '2026-11-30T08:00:00Z'), // previous month
  ];
  const wed = D('2026-12-23T12:00:00Z');
  it('finds the start of the week for different week starts', () => {
    expect(weekStartKey(wed, DUBAI, 1)).toBe('2026-12-21'); // Monday
    expect(weekStartKey(wed, DUBAI, 0)).toBe('2026-12-20'); // Sunday
    expect(weekStartKey(wed, DUBAI, 6)).toBe('2026-12-19'); // Saturday
  });
  it('counts this week and this month', () => {
    expect(weekCount(ev, wed, DUBAI, 1)).toBe(3);
    expect(weekCount(ev, wed, DUBAI, 0)).toBe(4);
    expect(monthCount(ev, wed, DUBAI)).toBe(4);
  });
  it('totals per tasbeeh and has unique ids', () => {
    const e2 = [tap('1', '2026-12-23T08:00:00Z', 'x'), tap('2', '2026-12-23T08:00:00Z', 'y'), tap('3', '2026-12-23T08:00:01Z', 'x')];
    expect(totalsByTasbeeh(e2).get('x')).toBe(2);
    const ids = DEFAULT_TASBEEHS.map((d) => d.id);
    expect(new Set(ids).size).toBe(ids.length);
  });
});

import { hijriFromYMD, nextRamadan, isRamadan } from './hijri';
describe('hijri dates', () => {
  it('converts a known date (Umm al-Qura)', () => {
    const h = hijriFromYMD(2026, 12, 25);
    expect(h).toEqual({ day: 16, month: 7, year: 1448 }); // 16 Rajab 1448
  });
  it('adjusts by a day', () => {
    expect(hijriFromYMD(2026, 12, 25, -1).day).toBe(15);
    expect(hijriFromYMD(2026, 12, 25, 1).day).toBe(17);
  });
  it('finds the next Ramadan around 8 Feb 2027', () => {
    const r = nextRamadan(2026, 12, 25);
    expect(r.hijriYear).toBe(1448);
    expect(r.y).toBe(2027); expect(r.m).toBe(2);
    expect(Math.abs(r.d - 8)).toBeLessThanOrEqual(1);
    expect(r.daysAway).toBeGreaterThan(40); expect(r.daysAway).toBeLessThan(50);
  });
  it('knows when it is Ramadan', () => {
    const r = nextRamadan(2026, 12, 25);
    expect(isRamadan(hijriFromYMD(r.y, r.m, r.d + 5))).toBe(true);
    expect(isRamadan(hijriFromYMD(2026, 12, 25))).toBe(false);
  });
});

describe('qibla', () => {
  // Reference bearings from widely published Qibla tables (+/- 1 degree).
  it.each([
    ['Dubai', 25.2048, 55.2708, 258.5],
    ['Karachi', 24.8607, 67.0011, 268.9],
    ['London', 51.5074, -0.1278, 118.9],
    ['New York', 40.7128, -74.006, 58.5],
    ['Jakarta', -6.2088, 106.8456, 295.1],
    ['Sydney', -33.8688, 151.2093, 277.5],
    ['Cairo', 30.0444, 31.2357, 136.1],
  ])('bearing %s', (_n, la, lo, exp) => {
    expect(Math.abs(angleDiff(qiblaBearing(la, lo), exp))).toBeLessThan(1.2);
  });
  it('distance', () => {
    expect(Math.abs(distanceToKaabaKm(25.2048, 55.2708) - 1630)).toBeLessThan(40);
    expect(Math.abs(distanceToKaabaKm(51.5074, -0.1278) - 4790)).toBeLessThan(60);
    expect(distanceToKaabaKm(21.4225, 39.8262)).toBeLessThan(0.01);
  });
  it('angle helpers', () => {
    expect(norm360(-10)).toBe(350);
    expect(angleDiff(350, 10)).toBe(20);
    expect(angleDiff(10, 350)).toBe(-20);
    expect(cardinal(258)).toBe('W');
    expect(cardinal(359)).toBe('N');
  });
  it('heading: flat phone, alpha 0 faces north; alpha 90 faces west (270)', () => {
    expect(Math.abs(angleDiff(headingFromOrientation(0, 0, 0), 0))).toBeLessThan(0.01);
    expect(Math.abs(angleDiff(headingFromOrientation(90, 0, 0), 270))).toBeLessThan(0.01);
  });
  it('heading: upright phone (beta 90) still gives sensible heading', () => {
    expect(Math.abs(angleDiff(headingFromOrientation(0, 90, 0), 0))).toBeLessThan(0.01);
    expect(Math.abs(angleDiff(headingFromOrientation(180, 90, 0), 180))).toBeLessThan(0.01);
  });
  it('smoothing wraps around north', () => {
    const v = smoothHeading(359, 3, 0.5);
    expect(Math.abs(angleDiff(v, 1))).toBeLessThan(0.01);
    expect(smoothHeading(null, 400)).toBe(40);
  });
});

describe('dua of the day', () => {
  it('shows every dua once per cycle, then reshuffles', () => {
    for (const n of [30, 37, 1, 2]) {
      const seen = new Set<number>();
      for (let d = 0; d < n; d++) seen.add(duaIndexForDay(n, 20000 * n + d));
      expect(seen.size).toBe(n);
    }
  });
  it('same day gives the same dua, and consecutive days differ', () => {
    const day = dayNumber(2026, 12, 26);
    expect(duaIndexForDay(30, day)).toBe(duaIndexForDay(30, day));
    expect(duaIndexForDay(30, day)).not.toBe(duaIndexForDay(30, day + 1));
  });
  it('order differs between cycles (not the same fixed sequence)', () => {
    const a = Array.from({ length: 30 }, (_, i) => duaIndexForDay(30, 30 * 100 + i)).join();
    const b = Array.from({ length: 30 }, (_, i) => duaIndexForDay(30, 30 * 101 + i)).join();
    expect(a).not.toBe(b);
  });
  it('dayNumber', () => { expect(dayNumber(1970, 1, 2)).toBe(1); });

  it('Hijri month names come from the built-in table in all three languages', () => {
    expect(hijriMonthName(7, 'en')).toBe('Rajab');
    expect(hijriMonthName(9, 'ar')).toBe('رمضان');
    expect(hijriMonthName(9, 'ur')).toBe('رمضان');
    for (const l of ['en', 'ar', 'ur']) expect(new Set(Array.from({ length: 12 }, (_, k) => hijriMonthName(k + 1, l))).size).toBe(12);
  });
});

import { hasanatOf, groupTotals, groupOf, duaCountId, azkarCountId, allTimeTotal as allTotal, makeEvent as mkEv, totalsByTasbeeh as perId, todayCount as todayN } from './index';
describe('good deed account', () => {
  it('is ten per count, never negative', () => {
    expect(hasanatOf(1480)).toBe(14800);
    expect(hasanatOf(0)).toBe(0);
    expect(hasanatOf(-5)).toBe(0);
  });
  it('dua reads and azkar are ordinary counts, so they reach the lifetime total and today', () => {
    const now = Date.UTC(2027, 0, 2, 10);
    const ev = [mkEv('subhanallah', 'tap', now), mkEv(duaCountId('d01'), 'tap', now), mkEv(azkarCountId('istighfar'), 'tap', now), mkEv(azkarCountId('istighfar'), 'tap', now)];
    expect(allTotal(ev)).toBe(4);
    expect(todayN(ev, now, 240)).toBe(4);
    expect(hasanatOf(allTotal(ev))).toBe(40);
  });
  it('groups dua and azkar ids into one row each', () => {
    const rows = groupTotals(new Map([['subhanallah', 5], ['dua:d01', 2], ['dua:d02', 3], ['azkar:x', 1], ['free', 0]]));
    expect(rows.map((r) => [r.key, r.count])).toEqual([['subhanallah', 5], ['duas', 5], ['azkar', 1]]);
    expect(groupOf('azkar:y')).toBe('azkar');
    expect(perId([]).size).toBe(0);
  });
});
