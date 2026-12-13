// Groups flights into trips. Flights within TRIP_GAP_DAYS of each other belong together, and a trip
// ends when you fly back to where it started. People can split or join trips and rename them;
// those edits are kept in the "tripEdits" meta entry, keyed by stub id.
import { useLiveQuery } from 'dexie-react-hooks';
import { getAirport } from './airports';
import { getMeta, setMeta } from './db';
import type { Stub } from './types';

export const TRIP_GAP_DAYS = 4;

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
export function groupTrips(stubs: Stub[], edits: TripEdits = NO_EDITS): Group[] {
  const splits = new Set(edits.splits), joins = new Set(edits.joins);
  const runs: Stub[][] = [];
  let cur: Stub[] | null = null, closed = false;
  for (const s of [...stubs].sort(byDate)) {
    const last = cur?.[cur.length - 1];
    const together = !!cur && !splits.has(s.id) &&
      (joins.has(s.id) || (!closed && dayNum(s.date) - dayNum(last!.date) <= TRIP_GAP_DAYS));
    if (together) cur!.push(s); else runs.push(cur = [s]);
    closed = s.to === cur![0].from; // back where the trip started
  }
  return runs.map(r => r.length === 1 ? { kind: 'single', stub: r[0] } : { kind: 'trip', trip: makeTrip(r, edits) });
}

function makeTrip(stubs: Stub[], edits: TripEdits): Trip {
  const autoName = placeName(stubs);
  const custom = edits.names[stubs[0].id]?.trim();
  return { id: stubs[0].id, stubs, autoName, name: custom || autoName, custom: !!custom, dates: dateRange(stubs[0].date, stubs[stubs.length - 1].date) };
}

/** "Japan", "Japan + Korea", "Japan + 2 more"; for trips inside one country, the cities. */
export function placeName(stubs: Stub[]): string {
  const home = getAirport(stubs[0].from);
  const list = (xs: string[]) => xs.length <= 2 ? xs.join(' + ') : `${xs[0]} + ${xs.length - 1} more`;
  const countries = uniq(stubs.map(s => getAirport(s.to)).filter(a => a && a.country !== home?.country).map(a => a!.countryName));
  if (countries.length) return list(countries);
  const cities = uniq(stubs.map(s => getAirport(s.to)?.city ?? s.to).filter(c => c !== (home?.city ?? stubs[0].from)));
  return list(cities.length ? cities : [getAirport(stubs[0].to)?.city ?? stubs[0].to]);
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
