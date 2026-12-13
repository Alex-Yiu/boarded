// Current direct passenger routes (from github.com/Jonty/airline-route-data, refreshed weekly
// by scripts/build-routes.mjs). Loaded lazily: it's only needed for manual entry and sample passes.
import { getAirport } from './airports';

export interface RouteIndex {
  updated: string;
  /** from → (to → airline codes) */
  out: Map<string, Map<string, string[]>>;
  /** to → origins, built on first use */
  into: Map<string, string[]>;
  carriers: Record<string, string>;
}

let loading: Promise<RouteIndex> | null = null;

export function loadRoutes(): Promise<RouteIndex> {
  loading ??= import('../data/routes.json').then(({ default: d }) => {
    const out = new Map<string, Map<string, string[]>>();
    const into = new Map<string, string[]>();
    for (const [from, s] of Object.entries(d.routes as Record<string, string>)) {
      const m = new Map<string, string[]>();
      for (const item of s.split('|')) {
        const [to, cs] = item.split(':');
        m.set(to, cs ? cs.split('.') : []);
        (into.get(to) ?? into.set(to, []).get(to)!).push(from);
      }
      out.set(from, m);
    }
    return { updated: d.updated, out, into, carriers: d.carriers as Record<string, string> };
  });
  return loading;
}

export function hasRoute(r: RouteIndex, from: string, to: string) {
  return !!r.out.get(from)?.has(to);
}

export function carriersFor(r: RouteIndex, from: string, to: string): { code: string; name: string }[] {
  return (r.out.get(from)?.get(to) ?? []).map(code => ({ code, name: r.carriers[code] ?? code }));
}

/** Where you can fly direct from an airport, busiest-looking first (more airlines first). */
export function destinationsFrom(r: RouteIndex, from: string) {
  return [...(r.out.get(from) ?? new Map<string, string[]>())]
    .map(([code, cs]) => ({ code, carriers: cs }))
    .sort((a, b) => b.carriers.length - a.carriers.length || a.code.localeCompare(b.code));
}

/** Airports with a direct flight to `to`, nearest-first relative to `near` when given. */
export function originsTo(r: RouteIndex, to: string, near?: string) {
  const list = [...(r.into.get(to) ?? [])];
  const n = near ? getAirport(near) : undefined;
  if (n) {
    const d = (c: string) => { const a = getAirport(c); return a ? Math.hypot(a.lat - n.lat, a.lon - n.lon) : 999; };
    list.sort((a, b) => d(a) - d(b));
  }
  return list;
}

/**
 * A random real route for the sample pass, from anywhere in the world.
 * Origins are drawn from the 200 best-connected airports so samples feel familiar.
 */
export function randomRoute(r: RouteIndex): { from: string; to: string; carrier: string } {
  const hubs = [...r.out.entries()].sort((a, b) => b[1].size - a[1].size).slice(0, 200);
  for (let tries = 0; tries < 20; tries++) {
    const [from, dests] = hubs[Math.floor(Math.random() * hubs.length)];
    const options = [...dests].filter(([, cs]) => cs.length);
    if (!options.length) continue;
    const [to, cs] = options[Math.floor(Math.random() * options.length)];
    return { from, to, carrier: cs[Math.floor(Math.random() * cs.length)] };
  }
  return { from: 'CRK', to: 'ENI', carrier: 'DG' };
}
