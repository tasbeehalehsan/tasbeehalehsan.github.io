/** Dua of the Day: a "shuffle bag". Every dua is shown once before any repeats,
 *  in a random-looking order that is the same for everyone on the same day and needs no storage or server. */

function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Whole days since 1970-01-01 for a calendar date (the user's own local date). */
export const dayNumber = (y: number, m: number, d: number): number => Math.floor(Date.UTC(y, m - 1, d) / 86400000);

/** Index (0 to count-1) of the dua for a given day. `offset` lets the user step to other duas. */
export function duaIndexForDay(count: number, day: number): number {
  if (count <= 0) return 0;
  const cycle = Math.floor(day / count), pos = ((day % count) + count) % count;
  const order = Array.from({ length: count }, (_, i) => i);
  const rnd = mulberry32(cycle * 2654435761 + 12345);
  for (let i = count - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; }
  return order[pos];
}
