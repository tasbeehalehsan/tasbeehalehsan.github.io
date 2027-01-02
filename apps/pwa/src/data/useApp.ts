import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  DEFAULT_SETTINGS, DEFAULT_TASBEEHS, justCompletedRound, lastUndoable, makeEvent, shouldShowSupportSheet,
  stateFor, streak, todayCount, allTimeTotal, weekCount, monthCount, totalsByTasbeeh, dayTotalsByTasbeeh,
} from '@misbaha/core';
import type { CountEvent, EventKind, Settings } from '@misbaha/core';
import { APP_CONFIG } from '../config/app.config';
import { openStorage } from './storage';
import type { Storage } from './storage';

const tz = () => -new Date().getTimezoneOffset();

export function useApp() {
  const [ready, setReady] = useState(false);
  const [events, setEvents] = useState<CountEvent[]>([]);
  const [settings, setSettings] = useState<Settings>(DEFAULT_SETTINGS);
  const [persistent, setPersistent] = useState(true);
  const [lastShown, setLastShown] = useState<number | null>(null);
  const [neverAsk, setNeverAsk] = useState(false);
  const [roundFlash, setRoundFlash] = useState(0);
  const [supportOpen, setSupportOpen] = useState(false);
  const [exitDay, setExitDayState] = useState('');
  const storage = useRef<Storage | null>(null);

  useEffect(() => {
    let alive = true;
    openStorage().then(async (s) => {
      storage.current = s;
      const [ev, st, ls, na, xd] = await Promise.all([
        s.loadEvents(), s.loadSettings(), s.loadKV<number | null>('supportLastShown', null), s.loadKV<boolean>('supportNever', false), s.loadKV<string>('exitSummaryDay', ''),
      ]);
      if (!alive) return;
      setExitDayState(xd);
      setEvents(ev); setSettings(st); setLastShown(ls); setNeverAsk(na); setPersistent(s.persistent); setReady(true);
    });
    return () => { alive = false; };
  }, []);

  const now = Date.now();
  const tasbeehs = useMemo(() => [...DEFAULT_TASBEEHS, ...settings.customTasbeehs], [settings.customTasbeehs]);
  const def = tasbeehs.find((d) => d.id === settings.activeTasbeehId) ?? tasbeehs[0];
  const cur = useMemo(() => stateFor(events, def.id), [events, def.id]);
  const today = useMemo(() => todayCount(events, now, tz()), [events, now]);
  const streakDays = useMemo(() => streak(events, now, tz()), [events, now]);
  const total = useMemo(() => allTimeTotal(events), [events]);
  const week = useMemo(() => weekCount(events, now, tz(), settings.weekStart), [events, now, settings.weekStart]);
  const month = useMemo(() => monthCount(events, now, tz()), [events, now]);
  const perTasbeeh = useMemo(() => totalsByTasbeeh(events), [events]);
  const perTasbeehToday = useMemo(() => dayTotalsByTasbeeh(events, now, tz()), [events, now]);
  const canUndo = useMemo(() => lastUndoable(events) !== undefined, [events]);

  const append = useCallback((kind: EventKind, tasbeehId: string, target?: string) => {
    const e = makeEvent(tasbeehId, kind, Date.now(), target);
    setEvents((prev) => [...prev, e]);
    storage.current?.addEvent(e);
    return e;
  }, []);

  const buzz = useCallback((ms: number | number[]) => {
    if (settings.vibrate && 'vibrate' in navigator) navigator.vibrate(ms);
  }, [settings.vibrate]);

  const tap = useCallback(() => {
    append('tap', def.id);
    const after = cur.round + 1;
    if (justCompletedRound(after, def.target)) { buzz([60, 40, 60]); setRoundFlash((n) => n + 1); }
    else buzz(12);
    if (shouldShowSupportSheet({ enabled: APP_CONFIG.support.enabled, neverAsk, lastShownAt: lastShown }, streak([...events, makeEvent(def.id, 'tap')], Date.now(), tz()), Date.now()) && today === 0) {
      setSupportOpen(true);
    }
  }, [append, def, cur.round, buzz, events, neverAsk, lastShown, today]);

  /** One counted dua read or azkar step. Stored as a normal tap on a pseudo id (dua:<id>, azkar:<id>), so totals, streak and the account include it. */
  const countOther = useCallback((tasbeehId: string) => { append('tap', tasbeehId); buzz(12); }, [append, buzz]);
  const markExitSummary = useCallback((day: string) => { setExitDayState(day); storage.current?.saveKV('exitSummaryDay', day); }, []);

  const minus = useCallback(() => { if (cur.round > 0) append('minus', def.id); }, [append, def.id, cur.round]);
  const reset = useCallback(() => { if (cur.round > 0) append('reset', def.id); }, [append, def.id, cur.round]);
  const undo = useCallback(() => {
    const last = lastUndoable(events);
    if (last) append('undo', last.tasbeehId, last.id);
  }, [append, events]);

  const update = useCallback((patch: Partial<Settings>) => {
    setSettings((prev) => {
      const next = { ...prev, ...patch };
      storage.current?.saveSettings(next);
      return next;
    });
  }, []);

  const closeSupport = useCallback((never: boolean) => {
    const t = Date.now();
    setSupportOpen(false); setLastShown(t); storage.current?.saveKV('supportLastShown', t);
    if (never) { setNeverAsk(true); storage.current?.saveKV('supportNever', true); }
  }, []);

  /** Add a user tasbeeh (for example a dua). If the same Arabic text was already added, it is just selected. */
  const addTasbeeh = useCallback((name: string, arabic: string, target: number) => {
    const existing = settings.customTasbeehs.find((d) => d.arabic === arabic);
    if (existing) { update({ activeTasbeehId: existing.id }); return existing.id; }
    const id = `c${Date.now().toString(36)}`;
    update({ customTasbeehs: [...settings.customTasbeehs, { id, arabic, nameKey: '', name, target }], activeTasbeehId: id });
    return id;
  }, [settings.customTasbeehs, update]);
  const removeTasbeeh = useCallback((id: string) => {
    update({ customTasbeehs: settings.customTasbeehs.filter((d) => d.id !== id), ...(settings.activeTasbeehId === id ? { activeTasbeehId: DEFAULT_TASBEEHS[0].id } : {}) });
  }, [settings.customTasbeehs, settings.activeTasbeehId, update]);
  return { ready, persistent, settings, update, def, tasbeehs, addTasbeeh, removeTasbeeh, cur, today, week, month, perTasbeeh, perTasbeehToday, streakDays, total, canUndo, tap, minus, reset, undo, roundFlash, countOther, exitDay, markExitSummary, supportOpen, setSupportOpen, closeSupport, events };
}
export type AppApi = ReturnType<typeof useApp>;
