import { describe, expect, it } from 'vitest';
import { buildWrap, earnedBadges, seatType, totals } from './stats';
import { haversineKm } from './geo';
import type { Stub } from './types';

const stub = (from: string, to: string, date: string, seat = '12A', theme: 'tropical' | 'city' = 'tropical'): Stub => ({
  id: `${from}${to}${date}`, from, to, date, flightNo: 'PR 1', seat, cabinClass: 'Economy',
  stickers: [{ id: `${theme}-x`, theme, tilt: 0 }], note: '', source: 'manual', createdAt: 0,
});

describe('distance', () => {
  it('MNL to NRT is about 3,000 km', () => {
    expect(haversineKm(14.5086, 121.02, 35.7686, 140.3887)).toBeGreaterThan(2900);
    expect(haversineKm(14.5086, 121.02, 35.7686, 140.3887)).toBeLessThan(3100);
  });
});

describe('totals and wrap', () => {
  const all = [
    stub('MNL', 'NRT', '2025-04-01', '30K', 'city'),
    stub('BXU', 'MNL', '2026-01-10'), stub('MNL', 'BXU', '2026-01-20', '14C'),
    stub('MNL', 'ENI', '2026-05-02', '2F'), stub('MNL', 'NRT', '2026-05-30', '22A', 'city'),
  ];
  it('counts flights, airports and countries', () => {
    const t = totals(all.slice(1));
    expect(t.flights).toBe(4);
    expect(t.airports.sort()).toEqual(['BXU', 'ENI', 'MNL', 'NRT']);
    expect(t.countries.sort()).toEqual(['JP', 'PH']);
  });
  it('builds one year only, with new places and top route', () => {
    const w = buildWrap(all, 2026);
    expect(w.stubs).toHaveLength(4);
    expect(w.newAirports.sort()).toEqual(['BXU', 'ENI']);
    expect(w.newCountries).toEqual([]);
    expect(w.topRoute).toMatchObject({ count: 2 });
    expect(w.seat).toBe('window');
    expect(w.vibe).toBe('city'); // destinations: MNL, BXU, ENI, NRT → tie, first seen wins
    expect(w.busiestMonth?.name).toBe('January');
    expect(w.quiet).toBe(false);
  });
  it('marks quiet years', () => expect(buildWrap(all, 2025).quiet).toBe(true));
  it('awards badges', () => {
    const ids = earnedBadges(all).map(b => b.id);
    expect(ids).toContain('first-international');
    expect(ids).toContain('five-flights');
    expect(ids).not.toContain('10k-club');
  });
  it('guesses seat types', () => {
    expect(seatType('12A')).toBe('window');
    expect(seatType('3D')).toBe('aisle');
    expect(seatType('31B')).toBe('middle');
    expect(seatType('')).toBeNull();
  });
});
