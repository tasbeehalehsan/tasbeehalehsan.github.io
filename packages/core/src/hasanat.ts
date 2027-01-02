/**
 * Good Deed Account. The unit is "hasanat". Every counted dhikr is worth at least ten good deeds
 * (Quran 6:160: a good deed is rewarded ten times over, at the least). It is a minimum estimate only.
 */
export const HASANAT_PER_COUNT = 10;
export const hasanatOf = (counts: number): number => Math.max(0, Math.floor(counts)) * HASANAT_PER_COUNT;

/** Dua reads and azkar steps are stored as ordinary tap events on these ids, so totals, streaks and the account pick them up. */
export const DUA_PREFIX = 'dua:';
export const AZKAR_PREFIX = 'azkar:';
export const duaCountId = (duaId: string) => DUA_PREFIX + duaId;
export const azkarCountId = (stepId: string) => AZKAR_PREFIX + stepId;

export type CountGroup = 'duas' | 'azkar' | 'tasbeeh';
export const groupOf = (tasbeehId: string): CountGroup =>
  tasbeehId.startsWith(DUA_PREFIX) ? 'duas' : tasbeehId.startsWith(AZKAR_PREFIX) ? 'azkar' : 'tasbeeh';

/** Adds the per-id totals of dua reads and azkar into one row each; every other id stays as it is. */
export function groupTotals(perId: Map<string, number>): { key: string; group: CountGroup; count: number }[] {
  const out = new Map<string, { key: string; group: CountGroup; count: number }>();
  for (const [id, count] of perId) {
    if (count <= 0) continue;
    const group = groupOf(id);
    const key = group === 'tasbeeh' ? id : group;
    const row = out.get(key) ?? { key, group, count: 0 };
    row.count += count;
    out.set(key, row);
  }
  return [...out.values()].sort((a, b) => b.count - a.count);
}
