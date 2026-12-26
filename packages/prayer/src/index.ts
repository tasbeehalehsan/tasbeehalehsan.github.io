import { CalculationMethod, Coordinates, HighLatitudeRule, Madhab, PrayerTimes } from 'adhan';
import type { CalculationParameters } from 'adhan';
import type { MethodId } from '@misbaha/content';

export type PrayerName = 'fajr' | 'sunrise' | 'dhuhr' | 'asr' | 'maghrib' | 'isha';
export const PRAYER_ORDER: PrayerName[] = ['fajr', 'sunrise', 'dhuhr', 'asr', 'maghrib', 'isha'];

export interface Place { lat: number; lon: number; tz: string }
export type Offsets = Record<'fajr' | 'dhuhr' | 'asr' | 'maghrib' | 'isha', number>;
export interface PrayerConfig { method: MethodId; hanafi: boolean; offsets: Offsets }
export const ZERO_OFFSETS: Offsets = { fajr: 0, dhuhr: 0, asr: 0, maghrib: 0, isha: 0 };

export interface DayTimes { y: number; m: number; d: number; key: string; times: Record<PrayerName, Date> }

/** The calendar date at `place` for a moment in time (not the phone's own date). */
export function localYMD(tz: string, at: Date): { y: number; m: number; d: number } {
  const parts = new Intl.DateTimeFormat('en-CA', { timeZone: tz, year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(at);
  const get = (t: string) => Number(parts.find((p) => p.type === t)!.value);
  return { y: get('year'), m: get('month'), d: get('day') };
}

function params(cfg: PrayerConfig, coords: Coordinates): CalculationParameters {
  const make: Record<MethodId, () => CalculationParameters> = {
    mwl: CalculationMethod.MuslimWorldLeague, egyptian: CalculationMethod.Egyptian, karachi: CalculationMethod.Karachi,
    ummalqura: CalculationMethod.UmmAlQura, dubai: CalculationMethod.Dubai, qatar: CalculationMethod.Qatar, kuwait: CalculationMethod.Kuwait,
    turkey: CalculationMethod.Turkey, singapore: CalculationMethod.Singapore, northamerica: CalculationMethod.NorthAmerica,
    moonsighting: CalculationMethod.MoonsightingCommittee,
  };
  const p = make[cfg.method]();
  p.madhab = cfg.hanafi ? Madhab.Hanafi : Madhab.Shafi;
  p.highLatitudeRule = HighLatitudeRule.recommended(coords);
  p.adjustments = { ...p.adjustments, fajr: (p.adjustments.fajr ?? 0) + cfg.offsets.fajr, dhuhr: (p.adjustments.dhuhr ?? 0) + cfg.offsets.dhuhr,
    asr: (p.adjustments.asr ?? 0) + cfg.offsets.asr, maghrib: (p.adjustments.maghrib ?? 0) + cfg.offsets.maghrib, isha: (p.adjustments.isha ?? 0) + cfg.offsets.isha };
  return p;
}

/** Times for one calendar day at the place. Instants are absolute; format them with the place's time zone. */
export function computeDay(place: Place, cfg: PrayerConfig, y: number, m: number, d: number): DayTimes {
  const coords = new Coordinates(place.lat, place.lon);
  // adhan reads the date's own (device-local) year/month/day, so build the date from the place's calendar date
  const pt = new PrayerTimes(coords, new Date(y, m - 1, d), params(cfg, coords));
  return { y, m, d, key: `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`,
    times: { fajr: pt.fajr, sunrise: pt.sunrise, dhuhr: pt.dhuhr, asr: pt.asr, maghrib: pt.maghrib, isha: pt.isha } };
}

function shiftDay(y: number, m: number, d: number, by: number) {
  const t = new Date(Date.UTC(y, m - 1, d + by));
  return { y: t.getUTCFullYear(), m: t.getUTCMonth() + 1, d: t.getUTCDate() };
}

export interface NextPrayer { name: PrayerName; at: Date; previous: { name: PrayerName; at: Date }; today: DayTimes }

/** The next prayer (sunrise included) after `now`, rolling over to tomorrow's Fajr after Isha. */
export function nextPrayer(place: Place, cfg: PrayerConfig, now: Date): NextPrayer {
  const { y, m, d } = localYMD(place.tz, now);
  const today = computeDay(place, cfg, y, m, d);
  for (let i = 0; i < PRAYER_ORDER.length; i++) {
    const n = PRAYER_ORDER[i];
    if (today.times[n] > now) {
      if (i > 0) return { name: n, at: today.times[n], previous: { name: PRAYER_ORDER[i - 1], at: today.times[PRAYER_ORDER[i - 1]] }, today };
      const yday = shiftDay(y, m, d, -1);
      const yt = computeDay(place, cfg, yday.y, yday.m, yday.d);
      return { name: n, at: today.times[n], previous: { name: 'isha', at: yt.times.isha }, today };
    }
  }
  const t = shiftDay(y, m, d, 1);
  const tomorrow = computeDay(place, cfg, t.y, t.m, t.d);
  return { name: 'fajr', at: tomorrow.times.fajr, previous: { name: 'isha', at: today.times.isha }, today };
}

export function formatTime(at: Date, tz: string, hour12: boolean, locale = 'en-GB'): string {
  const out = new Intl.DateTimeFormat(locale, { timeZone: tz, hour: 'numeric', minute: '2-digit', hour12 }).format(at);
  // Urdu CLDR data keeps Latin AM/PM; use Urdu words instead.
  return locale.startsWith('ur') ? out.replace(/\s*AM/i, ' صبح').replace(/\s*PM/i, ' شام') : out;
}

/** "1h 12m" / "12m" / "45s" style countdown parts. */
export function countdownParts(ms: number): { h: number; m: number; s: number } {
  const total = Math.max(0, Math.floor(ms / 1000));
  return { h: Math.floor(total / 3600), m: Math.floor((total % 3600) / 60), s: total % 60 };
}
