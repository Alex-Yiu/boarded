import data from '../data/airports.json';
import type { ThemeId } from './types';

export interface Airport {
  code: string; name: string; city: string; country: string; countryName: string;
  lat: number; lon: number; theme: ThemeId | '';
}

const byCode = new Map<string, Airport>();
for (const r of data.rows as [string, string, string, string, number, number, string][]) {
  byCode.set(r[0], {
    code: r[0], name: r[1], city: r[2], country: r[3],
    countryName: (data.countries as Record<string, string>)[r[3]] ?? r[3],
    lat: r[4], lon: r[5], theme: r[6] as ThemeId | '',
  });
}

export function getAirport(code: string): Airport | undefined {
  return byCode.get(code.trim().toUpperCase());
}

/** Search by code, city or name. Exact code match first. */
export function searchAirports(q: string, limit = 6): Airport[] {
  const s = q.trim().toLowerCase();
  if (!s) return [];
  const out: Airport[] = [];
  const exact = byCode.get(s.toUpperCase());
  if (exact) out.push(exact);
  for (const a of byCode.values()) {
    if (out.length >= limit) break;
    if (a === exact) continue;
    if (a.city.toLowerCase().startsWith(s) || a.name.toLowerCase().includes(s) || (s.length <= 3 && a.code.toLowerCase().startsWith(s)))
      out.push(a);
  }
  return out;
}

export function cityName(code: string): string {
  return getAirport(code)?.city ?? code;
}
