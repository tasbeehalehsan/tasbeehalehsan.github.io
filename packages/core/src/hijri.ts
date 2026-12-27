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

const MONTHS: Record<string, string[]> = {
  en: ['Muharram', 'Safar', "Rabi' al-Awwal", "Rabi' al-Thani", 'Jumada al-Awwal', 'Jumada al-Thani', 'Rajab', "Sha'ban", 'Ramadan', 'Shawwal', "Dhu al-Qi'dah", 'Dhu al-Hijjah'],
  ar: ['محرم', 'صفر', 'ربيع الأول', 'ربيع الآخر', 'جمادى الأولى', 'جمادى الآخرة', 'رجب', 'شعبان', 'رمضان', 'شوال', 'ذو القعدة', 'ذو الحجة'],
  ur: ['محرم', 'صفر', 'ربیع الاول', 'ربیع الثانی', 'جمادی الاول', 'جمادی الثانی', 'رجب', 'شعبان', 'رمضان', 'شوال', 'ذوالقعدہ', 'ذوالحجہ'],
};

/** Month name for a Hijri month number (1-12). Built-in table, so it never depends on the phone's language data. */
export function hijriMonthName(month: number, locale: string): string {
  const list = MONTHS[locale] ?? MONTHS.en;
  return list[(month - 1 + 12) % 12];
}
