import type { CountEvent, EventKind, TasbeehDef, TasbeehState } from './types';

let seq = 0;
/** Unique enough for one device: time + counter + random. */
export function newId(now: number = Date.now()): string {
  seq = (seq + 1) % 1_000_000;
  return `${now.toString(36)}-${seq.toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

export function makeEvent(tasbeehId: string, kind: EventKind, now: number = Date.now(), target?: string): CountEvent {
  return { id: newId(now), t: now, tasbeehId, kind, ...(target ? { target } : {}) };
}

/** Events that still count: an 'undo' cancels the event it points to (and is itself never counted). */
export function effectiveEvents(events: CountEvent[]): CountEvent[] {
  const undone = new Set<string>();
  for (const e of events) if (e.kind === 'undo' && e.target) undone.add(e.target);
  return events.filter((e) => e.kind !== 'undo' && !undone.has(e.id));
}

/** The latest event the user could still undo (not already undone, not an undo itself). */
export function lastUndoable(events: CountEvent[]): CountEvent | undefined {
  const eff = effectiveEvents(events);
  return eff[eff.length - 1];
}

export function stateFor(events: CountEvent[], tasbeehId: string): TasbeehState {
  let round = 0;
  let lifetime = 0;
  for (const e of effectiveEvents(events)) {
    if (e.tasbeehId !== tasbeehId) continue;
    if (e.kind === 'tap') { round += 1; lifetime += 1; }
    else if (e.kind === 'minus') { if (round > 0) round -= 1; if (lifetime > 0) lifetime -= 1; }
    else if (e.kind === 'reset') round = 0;
  }
  return { round, lifetime };
}

export interface RoundView {
  /** Position inside the current round, 0..target-1 (a full round shows target). */
  position: number;
  target: number;
  completedRounds: number;
}

export function roundView(round: number, def: Pick<TasbeehDef, 'target'>): RoundView {
  const t = def.target;
  if (round === 0) return { position: 0, target: t, completedRounds: 0 };
  const completedRounds = Math.floor(round / t);
  const rem = round % t;
  // Show a full ring right at completion (33/33) instead of 0/33.
  return { position: rem === 0 ? t : rem, target: t, completedRounds };
}

/** True when this tap just finished a round. */
export function justCompletedRound(roundAfterTap: number, target: number): boolean {
  return roundAfterTap > 0 && roundAfterTap % target === 0;
}
