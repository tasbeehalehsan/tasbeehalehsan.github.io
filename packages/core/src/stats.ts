import { effectiveEvents } from './counter';
import type { CountEvent } from './types';

/** "2026-12-23" for the user's local day. tzOffsetMin = minutes ahead of UTC (Dubai = 240). */
export function dayKey(t: number, tzOffsetMin: number): string {
  return new Date(t + tzOffsetMin * 60_000).toISOString().slice(0, 10);
}

/** Net taps per local day (taps minus minus-presses), across all tasbeehs. Never below 0. */
export function countsByDay(events: CountEvent[], tzOffsetMin: number): Map<string, number> {
  const m = new Map<string, number>();
  for (const e of effectiveEvents(events)) {
    if (e.kind !== 'tap' && e.kind !== 'minus') continue;
    const k = dayKey(e.t, tzOffsetMin);
    m.set(k, Math.max(0, (m.get(k) ?? 0) + (e.kind === 'tap' ? 1 : -1)));
  }
  return m;
}

export function todayCount(events: CountEvent[], now: number, tzOffsetMin: number): number {
  return countsByDay(events, tzOffsetMin).get(dayKey(now, tzOffsetMin)) ?? 0;
}

function prevDay(key: string): string {
  const d = new Date(key + 'T00:00:00Z');
  d.setUTCDate(d.getUTCDate() - 1);
  return d.toISOString().slice(0, 10);
}

/**
 * Days in a row with at least one count, ending today. If today has no count yet,
 * the streak is still alive when yesterday had one (so it only breaks after a missed day).
 */
export function streak(events: CountEvent[], now: number, tzOffsetMin: number): number {
  const days = countsByDay(events, tzOffsetMin);
  const today = dayKey(now, tzOffsetMin);
  let cursor = (days.get(today) ?? 0) > 0 ? today : prevDay(today);
  let n = 0;
  while ((days.get(cursor) ?? 0) > 0) { n += 1; cursor = prevDay(cursor); }
  return n;
}

export function allTimeTotal(events: CountEvent[]): number {
  let n = 0;
  for (const e of effectiveEvents(events)) {
    if (e.kind === 'tap') n += 1;
    else if (e.kind === 'minus' && n > 0) n -= 1;
  }
  return n;
}

/** Local calendar date key of the first day of the week containing `t`. weekStart: 0 Sun, 1 Mon, 6 Sat. */
export function weekStartKey(t: number, tzOffsetMin: number, weekStart: number): string {
  const key = dayKey(t, tzOffsetMin);
  const dow = new Date(key + 'T00:00:00Z').getUTCDay();
  const back = (dow - weekStart + 7) % 7;
  const d = new Date(key + 'T00:00:00Z');
  d.setUTCDate(d.getUTCDate() - back);
  return d.toISOString().slice(0, 10);
}

/** Net count from the start of this week up to and including today. */
export function weekCount(events: CountEvent[], now: number, tzOffsetMin: number, weekStart: number): number {
  const from = weekStartKey(now, tzOffsetMin, weekStart);
  const today = dayKey(now, tzOffsetMin);
  let n = 0;
  for (const [k, v] of countsByDay(events, tzOffsetMin)) if (k >= from && k <= today) n += v;
  return n;
}

/** Net count for the current Gregorian calendar month. */
export function monthCount(events: CountEvent[], now: number, tzOffsetMin: number): number {
  const prefix = dayKey(now, tzOffsetMin).slice(0, 7);
  let n = 0;
  for (const [k, v] of countsByDay(events, tzOffsetMin)) if (k.startsWith(prefix)) n += v;
  return n;
}

/** All-time net count per tasbeeh id. */
export function totalsByTasbeeh(events: CountEvent[]): Map<string, number> {
  const m = new Map<string, number>();
  for (const e of effectiveEvents(events)) {
    if (e.kind === 'tap') m.set(e.tasbeehId, (m.get(e.tasbeehId) ?? 0) + 1);
    else if (e.kind === 'minus') m.set(e.tasbeehId, Math.max(0, (m.get(e.tasbeehId) ?? 0) - 1));
  }
  return m;
}

/** Net count per tasbeeh id for one local day. */
export function dayTotalsByTasbeeh(events: CountEvent[], now: number, tzOffsetMin: number): Map<string, number> {
  const today = dayKey(now, tzOffsetMin);
  const m = new Map<string, number>();
  for (const e of effectiveEvents(events)) {
    if (dayKey(e.t, tzOffsetMin) !== today) continue;
    if (e.kind === 'tap') m.set(e.tasbeehId, (m.get(e.tasbeehId) ?? 0) + 1);
    else if (e.kind === 'minus') m.set(e.tasbeehId, Math.max(0, (m.get(e.tasbeehId) ?? 0) - 1));
  }
  return m;
}
