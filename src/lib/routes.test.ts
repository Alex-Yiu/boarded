import { describe, expect, it } from 'vitest';
import { getAirport } from './airports';
import { parseBcbp } from './bcbp';
import { carriersFor, destinationsFrom, hasRoute, loadRoutes, originsTo, randomRoute } from './routes';
import { randomSampleBcbp } from './sample';

describe('routes', () => {
  it('knows Manila–El Nido is not flown, Clark–El Nido is', async () => {
    const r = await loadRoutes();
    expect(hasRoute(r, 'MNL', 'ENI')).toBe(false);
    expect(hasRoute(r, 'CRK', 'ENI')).toBe(true);
    expect(carriersFor(r, 'CRK', 'ENI').length).toBeGreaterThan(0);
  });
  it('suggests where El Nido flights leave from, nearest to Manila first', async () => {
    const r = await loadRoutes();
    const o = originsTo(r, 'ENI', 'MNL');
    expect(o).toContain('CRK');
    expect(o[0]).toBe('CRK');
  });
  it('lists destinations from an airport', async () => {
    const r = await loadRoutes();
    expect(destinationsFrom(r, 'MNL').map(d => d.code)).toContain('NRT');
  });
  it('picks real routes from many countries for samples', async () => {
    const r = await loadRoutes();
    const countries = new Set<string>();
    for (let i = 0; i < 60; i++) {
      const x = randomRoute(r);
      expect(hasRoute(r, x.from, x.to)).toBe(true);
      countries.add(getAirport(x.from)!.country);
    }
    expect(countries.size).toBeGreaterThan(8);
    expect(countries.has('PH') && countries.size === 1).toBe(false);
  });
  it('makes sample passes that parse', async () => {
    const p = parseBcbp(await randomSampleBcbp());
    expect(p.legs[0].from).toMatch(/^[A-Z]{3}$/);
  });
});
