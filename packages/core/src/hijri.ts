/** Hijri dates from the browser's built-in Umm al-Qura calendar. No outside data. The user can shift by +/-2 days to match local moon sighting. */
export interface HijriDate { day: number; month: number; year: number }

const cache = new Map<string, Intl.DateTimeFormat>();
function fmt(timeZone: string) {
  let f = cache.get(timeZone);
  if (!f) { f = new Intl.DateTimeFormat('en-u-ca-islamic-umalqura', { timeZone, day: 'numeric', month: 'numeric', year: 'numeric' }); cache.set(timeZone, f); }
  return f;
}

/** Hijri date for a calendar day (given as y/m/d at the user's place), shifted by `adjust` days. */
export function hijriFromYMD(y: number, m: number, d: number, adjust = 0, timeZone = 'UTC'): HijriDate {
  // noon UTC of that calendar day, shifted, then read in UTC so the local date cannot slip a day
  const at = new Date(Date.UTC(y, m - 1, d + adjust, 12));
  const parts = fmt('UTC').formatToParts(at);
  const g = (t: string) => Number(parts.find((p) => p.type === t)!.value);
  void timeZone;
  return { day: g('day'), month: g('month'), year: g('year') };
}

/** Next 1 Ramadan on or after the given calendar day. Returns the Gregorian y/m/d and the whole days until it. */
export function nextRamadan(y: number, m: number, d: number, adjust = 0): { y: number; m: number; d: number; daysAway: number; hijriYear: number } {
  for (let i = 0; i < 400; i++) {
    const t = new Date(Date.UTC(y, m - 1, d + i));
    const h = hijriFromYMD(t.getUTCFullYear(), t.getUTCMonth() + 1, t.getUTCDate(), adjust);
    if (h.month === 9 && h.day === 1) return { y: t.getUTCFullYear(), m: t.getUTCMonth() + 1, d: t.getUTCDate(), daysAway: i, hijriYear: h.year };
  }
  throw new Error('Ramadan not found');
}

export function isRamadan(h: HijriDate): boolean { return h.month === 9; }

/** Localised month name for a Hijri month number (1-12). */
export function hijriMonthName(month: number, locale: string): string {
  // pick a reference day inside that month of year 1448, then ask Intl for its month name
  for (let i = 0; i < 400; i++) {
    const t = new Date(Date.UTC(2026, 5, 1 + i, 12));
    const parts = new Intl.DateTimeFormat('en-u-ca-islamic-umalqura', { timeZone: 'UTC', day: 'numeric', month: 'numeric', year: 'numeric' }).formatToParts(t);
    if (Number(parts.find((p) => p.type === 'month')!.value) === month && Number(parts.find((p) => p.type === 'day')!.value) === 10) {
      return new Intl.DateTimeFormat(`${locale}-u-ca-islamic-umalqura`, { timeZone: 'UTC', month: 'long' }).format(t);
    }
  }
  return String(month);
}
