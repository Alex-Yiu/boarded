import { describe, expect, it } from 'vitest';
import { dateRange, groupTrips, type Group, type TripEdits } from './trips';
import type { Stub } from './types';

let n = 0;
const st = (from: string, to: string, date: string): Stub => ({
  id: `s${++n}-${from}${to}`, from, to, date, flightNo: '', seat: '', cabinClass: '', stickers: [], note: '', source: 'manual', createdAt: n,
});
const shape = (g: Group[]) => g.map(x => x.kind === 'trip' ? x.trip.stubs.map(s => s.from + s.to).join(' ') : x.stub.from + x.stub.to);

describe('trips', () => {
  const japan = [st('MNL', 'NRT', '2026-03-10'), st('NRT', 'KIX', '2026-03-12'), st('KIX', 'MNL', '2026-03-14')];

  it('joins close flights and names the trip after the country', () => {
    const g = groupTrips([...japan].reverse());
    expect(shape(g)).toEqual(['MNLNRT NRTKIX KIXMNL']);
    expect(g[0].kind === 'trip' && g[0].trip.name).toBe('Japan');
    expect(g[0].kind === 'trip' && g[0].trip.dates).toBe('Mar 10–14, 2026');
  });

  it('ends a trip when you fly home, even if the next flight is soon', () => {
    const g = groupTrips([st('MNL', 'MPH', '2026-05-01'), st('MPH', 'MNL', '2026-05-03'), st('MNL', 'CEB', '2026-05-05'), st('CEB', 'MNL', '2026-05-07')]);
    expect(shape(g)).toEqual(['MNLMPH MPHMNL', 'MNLCEB CEBMNL']);
    expect(g.map(x => x.kind === 'trip' && x.trip.name)).toEqual(['Boracay', 'Cebu']);
  });

  it('groups a normal week away, since the flights connect', () => {
    const g = groupTrips([st('CRK', 'ENI', '2026-10-14'), st('ENI', 'CRK', '2026-10-21')]);
    expect(shape(g)).toEqual(['CRKENI ENICRK']);
    expect(g[0].kind === 'trip' && g[0].trip.name).toBe('El Nido');
  });

  it('never groups flights that do not connect, however close the dates', () => {
    // The reported bug: Beijing → Shiyan and Izmir → Malatya a day apart became a "Turkey" trip.
    expect(shape(groupTrips([st('PEK', 'WDS', '2026-12-05'), st('ADB', 'MLX', '2026-12-06')]))).toEqual(['PEKWDS', 'ADBMLX']);
  });

  it('names a hand-joined trip after every country in it', () => {
    const a = st('PEK', 'WDS', '2026-12-05'), b = st('ADB', 'MLX', '2026-12-06');
    const g = groupTrips([a, b], { names: {}, splits: [], joins: [b.id] });
    expect(g[0].kind === 'trip' && g[0].trip.name).toBe('China + Turkey');
  });

  it('allows a different airport in the same country while abroad (Tokyo in, Osaka out)', () => {
    const g = groupTrips([st('MNL', 'NRT', '2026-04-01'), st('KIX', 'MNL', '2026-04-09')]);
    expect(shape(g)).toEqual(['MNLNRT KIXMNL']);
    expect(g[0].kind === 'trip' && g[0].trip.name).toBe('Japan');
  });

  it('stops after 30 days, and can be switched off', () => {
    expect(shape(groupTrips([st('MNL', 'LAX', '2026-01-02'), st('LAX', 'MNL', '2026-02-10')]))).toEqual(['MNLLAX', 'LAXMNL']);
    const j = [st('MNL', 'NRT', '2026-03-10'), st('NRT', 'MNL', '2026-03-14')];
    expect(shape(groupTrips(j, undefined, false))).toEqual(['MNLNRT', 'NRTMNL']);
    expect(shape(groupTrips(j, { names: {}, splits: [], joins: [j[1].id] }, false))).toEqual(['MNLNRT NRTMNL']);
  });

  it('names multi-country trips', () => {
    const g = groupTrips([st('MNL', 'NRT', '2026-03-10'), st('NRT', 'ICN', '2026-03-13'), st('ICN', 'MNL', '2026-03-16')]);
    expect(g[0].kind === 'trip' && g[0].trip.name).toMatch(/^Japan \+ (South )?Korea/);
    const g3 = groupTrips([st('MNL', 'NRT', '2026-03-10'), st('NRT', 'ICN', '2026-03-12'), st('ICN', 'HKG', '2026-03-14'), st('HKG', 'MNL', '2026-03-16')]);
    expect(g3[0].kind === 'trip' && g3[0].trip.name).toBe('Japan + 2 more');
  });

  it('applies splits, joins and custom names', () => {
    const [a, b, c] = japan;
    const split: TripEdits = { names: {}, splits: [b.id], joins: [] };
    expect(shape(groupTrips(japan, split))).toEqual(['MNLNRT', 'NRTKIX KIXMNL']);
    const far = [st('CRK', 'ENI', '2026-10-14'), st('ENI', 'CRK', '2026-11-21')];
    expect(shape(groupTrips(far, { names: {}, splits: [], joins: [far[1].id] }))).toEqual(['CRKENI ENICRK']);
    const named = groupTrips(japan, { names: { [a.id]: 'Sakura run' }, splits: [], joins: [] });
    expect(named[0].kind === 'trip' && [named[0].trip.name, named[0].trip.custom]).toEqual(['Sakura run', true]);
    void c;
  });

  it('formats date ranges', () => {
    expect(dateRange('2026-03-30', '2026-04-02')).toBe('Mar 30 – Apr 2, 2026');
    expect(dateRange('2026-12-30', '2027-01-02')).toBe('Dec 30, 2026 – Jan 2, 2027');
  });
});
