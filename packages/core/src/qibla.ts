/** Qibla maths. Pure functions, no browser APIs, so they are easy to test. */

/** The Kaaba, Makkah (open geodata, rounded to 4 decimals). */
export const KAABA = { lat: 21.4225, lon: 39.8262 } as const;

const rad = (d: number) => (d * Math.PI) / 180;
const deg = (r: number) => (r * 180) / Math.PI;

/** Wrap any angle into 0 (inclusive) to 360 (exclusive). */
export const norm360 = (a: number): number => ((a % 360) + 360) % 360;

/** Signed shortest turn from `from` to `to`, in the range -180 to +180. */
export function angleDiff(from: number, to: number): number {
  const d = norm360(to - from);
  return d > 180 ? d - 360 : d;
}

/** Initial great-circle bearing (degrees clockwise from true north) from a place to the Kaaba. */
export function qiblaBearing(lat: number, lon: number): number {
  const p1 = rad(lat), p2 = rad(KAABA.lat), dl = rad(KAABA.lon - lon);
  const y = Math.sin(dl) * Math.cos(p2);
  const x = Math.cos(p1) * Math.sin(p2) - Math.sin(p1) * Math.cos(p2) * Math.cos(dl);
  return norm360(deg(Math.atan2(y, x)));
}

/** Great-circle distance to the Kaaba in kilometres (haversine). */
export function distanceToKaabaKm(lat: number, lon: number): number {
  const R = 6371.0088;
  const dp = rad(KAABA.lat - lat), dl = rad(KAABA.lon - lon);
  const a = Math.sin(dp / 2) ** 2 + Math.cos(rad(lat)) * Math.cos(rad(KAABA.lat)) * Math.sin(dl / 2) ** 2;
  return 2 * R * Math.asin(Math.min(1, Math.sqrt(a)));
}

const CARD = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'] as const;
export type Cardinal = (typeof CARD)[number];
export const cardinal = (bearing: number): Cardinal => CARD[Math.round(norm360(bearing) / 45) % 8];

/**
 * Compass heading (degrees clockwise from north) from device orientation angles.
 * Held flat (the usual way for a Qibla compass) it is the direction the top edge of the phone points.
 * Held upright it switches to the direction the back of the phone faces, so it keeps working in both poses.
 */
export function headingFromOrientation(alpha: number, beta: number, gamma: number): number {
  const a = rad(alpha), b = rad(beta), g = rad(gamma);
  const cA = Math.cos(a), sA = Math.sin(a), sB = Math.sin(b), cB = Math.cos(b), cG = Math.cos(g), sG = Math.sin(g);
  if (Math.abs(cB * cG) > 0.5) {
    // top edge of the phone, projected on the ground (x = east, y = north)
    return norm360(deg(Math.atan2(-sA * cB, cA * cB)));
  }
  // back of the phone
  const east = -(cA * sG + sA * sB * cG);
  const north = -(sA * sG - cA * sB * cG);
  return norm360(deg(Math.atan2(east, north)));
}

/** Smooth a heading with a circular low-pass filter (handles the 359 to 0 wrap). k is 0 to 1; smaller = smoother. */
export function smoothHeading(prev: number | null, next: number, k = 0.25): number {
  if (prev === null) return norm360(next);
  return norm360(prev + angleDiff(prev, next) * k);
}
