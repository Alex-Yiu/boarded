// Groups flights into trips. A flight joins the trip before it only when it CONNECTS: it leaves from
// where the last flight landed (same airport or city, or the same country while abroad) within
// TRIP_GAP_DAYS. A trip ends when you fly back home. Flights that don't connect are never grouped
// automatically. People can split, join and rename trips, and turn auto-grouping off; edits are
// kept in the "tripEdits" meta entry, keyed by stub id.
import { useLiveQuery } from 'dexie-react-hooks';
import { getAirport } from './airports';
import { getMeta, setMeta } from './db';
import type { Stub } from './types';

export const TRIP_GAP_DAYS = 30;

export interface TripEdits {
  /** Custom names, keyed by the trip's first stub id. */
  names: Record<string, string>;
  /** Stub ids that always start a new trip. */
  splits: string[];
  /** Stub ids that always join the trip before them. */
  joins: string[];
}
export const NO_EDITS: TripEdits = { names: {}, splits: [], joins: [] };

export interface Trip {
  id: string;          // first stub's id
  stubs: Stub[];       // oldest first
  name: string;        // custom name, or the automatic one
  autoName: string;
  custom: boolean;
  dates: string;       // "Mar 10–14, 2026" / "Mar 30 – Apr 2, 2026"
}
export type Group = { kind: 'trip'; trip: Trip } | { kind: 'single'; stub: Stub };

const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const dayNum = (d: string) => Date.UTC(+d.slice(0, 4), +d.slice(5, 7) - 1, +d.slice(8, 10)) / 86400000;
const byDate = (a: Stub, b: Stub) => a.date.localeCompare(b.date) || a.createdAt - b.createdAt;

/** Groups stubs (any order) into trips and single flights, oldest first. */
export function groupTrips(stubs: Stub[], edits: TripEdits = NO_EDITS, auto = true): Group[] {
  const splits = new Set(edits.splits), joins = new Set(edits.joins);
  const runs: Stub[][] = [];
  let cur: Stub[] | null = null, closed = false;
  for (const s of [...stubs].sort(byDate)) {
    const last = cur?.[cur.length - 1];
    const together = !!cur && !splits.has(s.id) &&
      (joins.has(s.id) || (auto && !closed && dayNum(s.date) - dayNum(last!.date) <= TRIP_GAP_DAYS && connects(last!, s, cur![0])));
    if (together) cur!.push(s); else runs.push(cur = [s]);
    closed = isHome(s.to, cur![0]);
  }
  return runs.map(r => r.length === 1 ? { kind: 'single', stub: r[0] } : { kind: 'trip', trip: makeTrip(r, edits) });
}

const place = (code: string) => { const a = getAirport(code); return { code, city: a?.city ?? code, country: a?.country ?? '' }; };
const sameCity = (a: string, b: string) => { const x = place(a), y = place(b); return a === b || (!!x.country && x.country === y.country && x.city === y.city); };

/** The next flight leaves from where the last one landed: same airport or city, or the same country while abroad (Tokyo in, Osaka out). */
function connects(prev: Stub, next: Stub, first: Stub): boolean {
  if (sameCity(prev.to, next.from)) return true;
  const landed = place(prev.to), leaves = place(next.from), home = place(first.from);
  return !!landed.country && landed.country === leaves.country && landed.country !== home.country;
}

/** Back where the trip started: the same city, or home country after time abroad. */
function isHome(to: string, first: Stub): boolean {
  if (sameCity(to, first.from)) return true;
  const t = place(to), home = place(first.from);
  return !!home.country && t.country === home.country && place(first.to).country !== home.country;
}

function makeTrip(stubs: Stub[], edits: TripEdits): Trip {
  const autoName = placeName(stubs);
  const custom = edits.names[stubs[0].id]?.trim();
  return { id: stubs[0].id, stubs, autoName, name: custom || autoName, custom: !!custom, dates: dateRange(stubs[0].date, stubs[stubs.length - 1].date) };
}

/**
 * Named after every place the trip went (each flight's destination, except the flight home):
 * "Japan", "Japan + South Korea", "Japan + 2 more"; a trip inside your own country uses cities ("Boracay").
 */
export function placeName(stubs: Stub[]): string {
  const list = (xs: string[]) => xs.length <= 2 ? xs.join(' + ') : `${xs[0]} + ${xs.length - 1} more`;
  const home = place(stubs[0].from);
  const visited = stubs.filter((s, i) => !(i === stubs.length - 1 && i > 0 && isHome(s.to, stubs[0]))).map(s => getAirport(s.to));
  const countries = uniq(visited.map(a => a?.country ?? '').filter(Boolean));
  if (countries.length === 1 && countries[0] === home.country) {
    const cities = uniq(visited.map((a, i) => a?.city ?? stubs[i].to).filter(c => c !== home.city));
    return list(cities.length ? cities : [place(stubs[0].to).city]);
  }
  return list(uniq(visited.map(a => a?.countryName ?? '').filter(Boolean)));
}

export function dateRange(a: string, b: string): string {
  const [ya, ma, da] = [+a.slice(0, 4), +a.slice(5, 7) - 1, +a.slice(8, 10)];
  const [yb, mb, db] = [+b.slice(0, 4), +b.slice(5, 7) - 1, +b.slice(8, 10)];
  if (a === b) return `${MON[ma]} ${da}, ${ya}`;
  if (ya !== yb) return `${MON[ma]} ${da}, ${ya} – ${MON[mb]} ${db}, ${yb}`;
  if (ma !== mb) return `${MON[ma]} ${da} – ${MON[mb]} ${db}, ${ya}`;
  return `${MON[ma]} ${da}–${db}, ${ya}`;
}

const uniq = <T,>(xs: T[]) => [...new Set(xs)];

/* ---------- edits ---------- */
export function useAutoTrips(): boolean {
  return useLiveQuery(() => getMeta<boolean>('autoTrips'), [], undefined) ?? true;
}
export const saveAutoTrips = (on: boolean) => setMeta('autoTrips', on);

export function useTripEdits(): TripEdits {
  return useLiveQuery(() => getMeta<TripEdits>('tripEdits'), [], undefined) ?? NO_EDITS;
}
async function update(fn: (e: TripEdits) => TripEdits) {
  const e = (await getMeta<TripEdits>('tripEdits')) ?? NO_EDITS;
  await setMeta('tripEdits', fn({ names: { ...e.names }, splits: [...e.splits], joins: [...e.joins] }));
}
/** Start a new trip at this flight. */
export const splitBefore = (stubId: string) => update(e => ({ ...e, splits: uniq([...e.splits, stubId]), joins: e.joins.filter(x => x !== stubId) }));
/** Join this flight (and the trip it starts) to the trip or flight before it. */
export const joinToPrevious = (stubId: string) => update(e => ({ ...e, joins: uniq([...e.joins, stubId]), splits: e.splits.filter(x => x !== stubId) }));
export const renameTrip = (tripId: string, name: string) => update(e => {
  const names = { ...e.names };
  if (name.trim()) names[tripId] = name.trim(); else delete names[tripId];
  return { ...e, names };
});

/** Break a trip back into single flights; the stubs stay. */
export const ungroupTrip = (trip: Trip) => update(e => {
  const rest = trip.stubs.slice(1).map(s => s.id);
  const names = { ...e.names }; delete names[trip.id];
  return { names, splits: uniq([...e.splits, ...rest]), joins: e.joins.filter(x => !rest.includes(x)) };
});
export const getTripEdits = async () => (await getMeta<TripEdits>('tripEdits')) ?? NO_EDITS;
export const restoreTripEdits = (e: TripEdits) => setMeta('tripEdits', e);
