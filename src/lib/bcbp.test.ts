import { describe, expect, it } from 'vitest';
import { cabinFromCompartment, parseBcbp, proposeYear } from './bcbp';
import { makeBcbp } from './sample';

// Real-world style examples (from the IATA BCBP implementation guide and public samples).
const IATA_EXAMPLE = 'M1DESMARAIS/LUC       EABC123 YULFRAAC 0834 326J001A0025 100';
const MULTI_LEG = 'M2DESMARAIS/LUC       EABC123 YULFRAAC 0834 326J001A0025 106>60000' + 'DEF456 FRAGVALH 3664 327C012C0002 100';

describe('parseBcbp', () => {
  it('reads route, flight, day, cabin and seat', () => {
    const p = parseBcbp(IATA_EXAMPLE);
    expect(p.legs[0]).toMatchObject({ from: 'YUL', to: 'FRA', carrier: 'AC', flightNumber: '834', julianDay: 326, compartment: 'J', seat: '1A' });
  });

  it('never returns the passenger name or booking reference', () => {
    const json = JSON.stringify(parseBcbp(IATA_EXAMPLE));
    expect(json).not.toContain('DESMARAIS');
    expect(json).not.toContain('ABC123');
  });

  it('reads every leg on a multi-leg pass', () => {
    const p = parseBcbp(MULTI_LEG);
    expect(p.legs.map(l => `${l.from}-${l.to}`)).toEqual(['YUL-FRA', 'FRA-GVA']);
    expect(p.legs[1]).toMatchObject({ carrier: 'LH', flightNumber: '3664', seat: '12C' });
  });

  it('reads the issue year digit from the conditional section', () => {
    const cond = '>518' + '0' + 'O' + 'W' + '5326' + 'B' + 'AC ';
    const raw = 'M1' + 'TEST/PAX'.padEnd(20) + 'EABC123 MNLCEBPR 1845 330Y023F0001 1' + cond.length.toString(16).toUpperCase().padStart(2, '0') + cond;
    const p = parseBcbp(raw);
    expect(p.issueYearDigit).toBe(5);
    expect(p.issueJulian).toBe(326);
  });

  it('handles generated sample passes', () => {
    const p = parseBcbp(makeBcbp({ from: 'BXU', to: 'MNL', carrier: '5J', flight: '788', julian: 45, compartment: 'Y', seat: '23F' }));
    expect(p.legs[0]).toMatchObject({ from: 'BXU', to: 'MNL', carrier: '5J', flightNumber: '788', julianDay: 45, seat: '23F' });
  });

  it('cleans special seats', () => {
    const raw = makeBcbp({ from: 'MNL', to: 'CEB', carrier: 'PR', flight: '1845', julian: 10, compartment: 'Y', seat: 'INF' });
    expect(parseBcbp(raw).legs[0].seat).toBe('');
  });

  it('rejects things that are not boarding passes', () => {
    expect(() => parseBcbp('https://example.com')).toThrow();
    expect(() => parseBcbp('M1' + 'x'.repeat(70))).toThrow();
  });
});

describe('cabinFromCompartment', () => {
  it('maps common codes', () => {
    expect(cabinFromCompartment('Y')).toBe('Economy');
    expect(cabinFromCompartment('J')).toBe('Business');
    expect(cabinFromCompartment('F')).toBe('First');
    expect(cabinFromCompartment('W')).toBe('Premium Economy');
  });
});

describe('proposeYear', () => {
  const today = new Date(2026, 11, 12); // 12 Dec 2026
  it('uses this year for past days', () => expect(proposeYear(100, today)).toBe(2026));
  it('allows a flight in the next two days', () => expect(proposeYear(347, today)).toBe(2026));
  it('uses last year for days well after today', () => expect(proposeYear(360, today)).toBe(2025));
  it('day 366 only exists in leap years', () => expect(proposeYear(366, new Date(2026, 0, 5))).toBe(2024));
  it('uses the issue year digit when present', () => {
    expect(proposeYear(20, today, 5, 350)).toBe(2026); // issued Dec 2025, flew Jan 2026
    expect(proposeYear(120, today, 4, 100)).toBe(2024);
  });
});
