/**
 * Phone location for prayer times. The position is read from the phone's own GPS/network sensors and stays on the phone:
 * the nearest city comes from the bundled city list, so no outside service is used.
 */
import { Capacitor } from '@capacitor/core';
import type { Location, Settings } from '@misbaha/core';
import { distanceKm, nearestCity } from '../data/prayerHelpers';

export interface DevicePosition { lat: number; lon: number }

const timeout = <T,>(p: Promise<T>, ms: number): Promise<T> =>
  Promise.race([p, new Promise<T>((_, rej) => setTimeout(() => rej(new Error('timeout')), ms))]);

/** Resolves with the position, or rejects with Error('denied' | 'unavailable' | 'timeout'). Never returns a plugin object (see adhan.ts). */
export async function getDevicePosition(): Promise<DevicePosition> {
  if (Capacitor.isNativePlatform()) {
    try {
      const { Geolocation } = await import('@capacitor/geolocation');
      const perm = await timeout(Geolocation.checkPermissions(), 8000);
      if (perm.location !== 'granted' && perm.coarseLocation !== 'granted') {
        const r = await timeout(Geolocation.requestPermissions({ permissions: ['location', 'coarseLocation'] }), 60000);
        if (r.location !== 'granted' && r.coarseLocation !== 'granted') throw new Error('denied');
      }
      const p = await timeout(Geolocation.getCurrentPosition({ enableHighAccuracy: false, timeout: 20000, maximumAge: 3600000 }), 30000);
      return { lat: +p.coords.latitude.toFixed(4), lon: +p.coords.longitude.toFixed(4) };
    } catch (e) {
      const m = String((e as Error)?.message ?? e).toLowerCase();
      const why = m.includes('denied') ? 'denied' : m.includes('timeout') ? 'timeout' : 'unavailable';
      throw new Error(`${why}: ${String((e as Error)?.message ?? e).slice(0, 80)}`);
    }
  }
  if (!('geolocation' in navigator)) throw new Error('unavailable');
  return new Promise((res, rej) => navigator.geolocation.getCurrentPosition(
    (p) => res({ lat: +p.coords.latitude.toFixed(4), lon: +p.coords.longitude.toFixed(4) }),
    (e) => rej(new Error(e.code === 1 ? 'denied' : e.code === 3 ? 'timeout' : 'unavailable')),
    { enableHighAccuracy: false, timeout: 15000, maximumAge: 600000 },
  ));
}

/** True when it is safe to read the location without a surprise permission pop-up (always on the Android app; in a browser only if already allowed). */
export async function canAutoLocate(): Promise<boolean> {
  if (Capacitor.isNativePlatform()) return true;
  try { return (await navigator.permissions.query({ name: 'geolocation' })).state === 'granted'; } catch { return false; }
}

/** Settings changes that put the prayer times at the given position. The method only changes when the country does. */
export function settingsForPosition(s: Settings, pos: DevicePosition): Partial<Settings> {
  const near = nearestCity(pos.lat, pos.lon);
  const close = distanceKm(pos.lat, pos.lon, near.lat, near.lon) <= 40;
  const prev = nearestCity(s.location.lat, s.location.lon);
  const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || near.tz;
  const location: Location = { cityId: close ? near.id : 'custom', name: close ? near.en : 'My location', lat: pos.lat, lon: pos.lon, tz };
  const out: Partial<Settings> = { location };
  if (prev.country !== near.country) { out.prayerMethod = near.method; out.hanafi = !!near.hanafi; }
  return out;
}
