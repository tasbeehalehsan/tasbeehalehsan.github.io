import { CITIES, METHODS, cityById } from '@misbaha/content';
import type { City } from '@misbaha/content';
import type { Settings } from '@misbaha/core';
import type { Place, PrayerConfig } from '@misbaha/prayer';
import type { LangId } from '@misbaha/core';

export const placeOf = (s: Settings): Place => ({ lat: s.location.lat, lon: s.location.lon, tz: s.location.tz });
export const configOf = (s: Settings): PrayerConfig => ({ method: s.prayerMethod, hanafi: s.hanafi, offsets: s.prayerOffsets });

export function cityLabel(s: Settings, lang: LangId): string {
  const c = cityById(s.location.cityId);
  return c ? c[lang] : s.location.name;
}
export const methodLabel = (id: string, lang: LangId) => METHODS.find((m) => m.id === id)?.[lang] ?? id;

/** Nearest bundled city (great-circle), used to suggest a method for a device or typed location. */
export function nearestCity(lat: number, lon: number): City {
  const rad = (x: number) => (x * Math.PI) / 180;
  let best = CITIES[0], bd = Infinity;
  for (const c of CITIES) {
    const a = Math.sin(rad(c.lat - lat) / 2) ** 2 + Math.cos(rad(lat)) * Math.cos(rad(c.lat)) * Math.sin(rad(c.lon - lon) / 2) ** 2;
    const d = 2 * Math.asin(Math.sqrt(a));
    if (d < bd) { bd = d; best = c; }
  }
  return best;
}
export const localeOf = (lang: LangId) => (lang === 'en' ? 'en-GB' : lang === 'ar' ? 'ar-u-nu-arab' : 'ur-u-nu-arabext');

/** Great-circle distance in km. */
export function distanceKm(aLat: number, aLon: number, bLat: number, bLon: number): number {
  const rad = (x: number) => (x * Math.PI) / 180;
  const a = Math.sin(rad(bLat - aLat) / 2) ** 2 + Math.cos(rad(aLat)) * Math.cos(rad(bLat)) * Math.sin(rad(bLon - aLon) / 2) ** 2;
  return 2 * 6371 * Math.asin(Math.sqrt(a));
}
