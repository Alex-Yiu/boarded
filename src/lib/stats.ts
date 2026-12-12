import { getAirport, cityName } from './airports';
import { EARTH_CIRCUMFERENCE_KM, routeKm } from './geo';
import { THEMES } from './themes';
import { themeForAirport } from './stickers';
import type { Stub } from './types';

export const yearOf = (s: Stub) => +s.date.slice(0, 4);
export const isInternational = (s: Stub) => {
  const a = getAirport(s.from), b = getAirport(s.to);
  return !!a && !!b && a.country !== b.country;
};

export interface Totals {
  flights: number; km: number; airports: string[]; countries: string[];
}

export function totals(stubs: Stub[]): Totals {
  const airports = new Set<string>(), countries = new Set<string>();
  let km = 0;
  for (const s of stubs) {
    airports.add(s.from); airports.add(s.to);
    for (const c of [s.from, s.to]) { const a = getAirport(c); if (a) countries.add(a.country); }
    km += routeKm(s.from, s.to);
  }
  return { flights: stubs.length, km: Math.round(km), airports: [...airports], countries: [...countries] };
}

export type SeatType = 'window' | 'aisle' | 'middle';

/** Fun guess only: seat letters vary by aircraft. */
export function seatType(seat: string): SeatType | null {
  const l = seat.match(/[A-Z]$/)?.[0];
  if (!l) return null;
  if ('AFKL'.includes(l)) return 'window';
  if ('CDGH'.includes(l)) return 'aisle';
  if ('BEJ'.includes(l)) return 'middle';
  return null;
}

export const SEAT_PERSONALITY: Record<SeatType, { title: string; line: string }> = {
  window: { title: 'Window Dreamer', line: 'Forehead on the glass, counting clouds. Respect.' },
  aisle: { title: 'Aisle Strategist', line: 'First off the plane, snacks within reach. A tactician.' },
  middle: { title: 'Middle Seat Survivor', line: 'Two armrests, zero complaints. A true hero.' },
};

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

export interface Wrap {
  year: number;
  stubs: Stub[];
  totals: Totals;
  aroundEarth: number;
  newAirports: string[];
  newCountries: string[];
  topRoute: { a: string; b: string; count: number } | null;
  seat: SeatType | null;
  vibe: keyof typeof THEMES | null;
  busiestMonth: { name: string; count: number } | null;
  photos: Blob[];
  quiet: boolean; // one or two flights: skip the number-heavy slides
}

export function buildWrap(all: Stub[], year: number): Wrap {
  const stubs = all.filter(s => yearOf(s) === year).sort((a, b) => a.date.localeCompare(b.date));
  const earlier = all.filter(s => yearOf(s) < year);
  const before = totals(earlier);
  const t = totals(stubs);

  const routes = new Map<string, number>();
  for (const s of stubs) { const k = [s.from, s.to].sort().join('-'); routes.set(k, (routes.get(k) ?? 0) + 1); }
  const top = [...routes].sort((x, y) => y[1] - x[1])[0];

  const seats = { window: 0, aisle: 0, middle: 0 };
  for (const s of stubs) { const t = seatType(s.seat); if (t) seats[t]++; }
  const seatTop = (Object.entries(seats) as [SeatType, number][]).sort((a, b) => b[1] - a[1])[0];

  // Travel vibe comes from where you flew to (stickers are optional now).
  const themes = new Map<string, number>();
  for (const s of stubs) { const t = themeForAirport(s.to).id; if (t !== 'default') themes.set(t, (themes.get(t) ?? 0) + 1); }
  const vibe = [...themes].sort((a, b) => b[1] - a[1])[0]?.[0] as Wrap['vibe'] | undefined;

  const months = new Array(12).fill(0);
  for (const s of stubs) months[+s.date.slice(5, 7) - 1]++;
  const bm = months.indexOf(Math.max(...months));

  return {
    year, stubs, totals: t,
    aroundEarth: t.km / EARTH_CIRCUMFERENCE_KM,
    newAirports: t.airports.filter(a => !before.airports.includes(a)),
    newCountries: t.countries.filter(c => !before.countries.includes(c)),
    topRoute: top ? { a: top[0].split('-')[0], b: top[0].split('-')[1], count: top[1] } : null,
    seat: seatTop && seatTop[1] > 0 ? seatTop[0] : null,
    vibe: vibe ?? null,
    busiestMonth: stubs.length ? { name: MONTHS[bm], count: months[bm] } : null,
    photos: stubs.map(s => s.photo).filter((p): p is Blob => !!p),
    quiet: stubs.length <= 2,
  };
}

/* ---------------- badges ---------------- */

export interface BadgeDef {
  id: string; title: string; short: string; description: string; sticker?: string; // rare sticker unlocked
  test: (all: Stub[], t: Totals) => boolean;
}

export const BADGES: BadgeDef[] = [
  { id: 'first-flight', title: 'Wheels Up', short: '1', description: 'Your first stub', test: a => a.length >= 1 },
  { id: 'first-international', title: 'Passport Stamped', short: 'INTL', description: 'First international flight', sticker: 'rare-goldplane', test: a => a.some(isInternational) },
  { id: 'five-flights', title: 'Frequent-ish Flyer', short: '5', description: '5 flights', test: a => a.length >= 5 },
  { id: 'ten-airports', title: 'Hub Hopper', short: '10', description: '10 different airports', test: (_, t) => t.airports.length >= 10 },
  { id: 'three-countries', title: 'Border Hopper', short: '3', description: '3 countries', test: (_, t) => t.countries.length >= 3 },
  { id: '10k-club', title: '10,000 km Club', short: '10K', description: 'About 10,000 km flown', sticker: 'rare-medal', test: (_, t) => t.km >= 10000 },
  { id: 'around-earth', title: 'Once Around the Earth', short: '40K', description: '40,075 km flown', sticker: 'rare-globe', test: (_, t) => t.km >= EARTH_CIRCUMFERENCE_KM },
];

export function earnedBadges(all: Stub[]): BadgeDef[] {
  const t = totals(all);
  return BADGES.filter(b => b.test(all, t));
}

export function routeLabel(s: Stub) {
  return `${cityName(s.from)} → ${cityName(s.to)}`;
}

export function formatKm(km: number) {
  return Math.round(km).toLocaleString('en-US');
}
