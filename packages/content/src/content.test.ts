import { describe, expect, it } from 'vitest';
import { DUAS, DUA_SECTION, DUA_SECTIONS, AZKAR, azkarSteps } from './index';

describe('duas tab content', () => {
  it('puts every dua in exactly one known section, and no section is empty', () => {
    const ids = new Set(DUA_SECTIONS.map((s) => s.id));
    for (const d of DUAS) expect(ids.has(DUA_SECTION[d.id]), d.id).toBe(true);
    for (const s of DUA_SECTIONS) expect(DUAS.some((d) => DUA_SECTION[d.id] === s.id), s.id).toBe(true);
    expect(Object.keys(DUA_SECTION).length).toBe(DUAS.length);
  });
  it('azkar: every step has a source and unique id; Fajr dua only on request', () => {
    expect(new Set(AZKAR.map((a) => a.id)).size).toBe(AZKAR.length);
    for (const a of AZKAR) { expect(a.ref.length).toBeGreaterThan(5); expect(a.arabic.length).toBeGreaterThan(5); expect(a.ur.length).toBeGreaterThan(5); }
    expect(azkarSteps(false).some((s) => s.id === 'fajr')).toBe(false);
    expect(azkarSteps(true).at(-1)?.id).toBe('fajr');
    // 33 + 33 + 33 + the tahlil completes one hundred
    expect(AZKAR.filter((a) => ['tasbih', 'tahmid', 'takbir'].includes(a.id)).map((a) => a.count)).toEqual([33, 33, 33]);
  });
});
