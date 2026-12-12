import { cabinFromCompartment, dateFromJulian, formatFlight, proposeYear, toISODate, type ParsedPass } from './bcbp';
import { pickStickers } from './stickers';
import type { Stub } from './types';

export interface Draft extends Omit<Stub, 'id' | 'createdAt'> {
  id?: string;          // set when editing an existing stub
  createdAt?: number;
  julian?: number;      // from a scan: the year still needs confirming
  proposedYear?: number;
}

export function draftsFromPass(p: ParsedPass, source: 'scan' | 'sample', today = new Date()): Draft[] {
  return p.legs.map(leg => {
    const year = proposeYear(leg.julianDay, today, p.issueYearDigit, p.issueJulian);
    return {
      from: leg.from, to: leg.to,
      date: toISODate(dateFromJulian(year, leg.julianDay)),
      julian: leg.julianDay, proposedYear: year,
      flightNo: formatFlight(leg.carrier, leg.flightNumber),
      seat: leg.seat, cabinClass: cabinFromCompartment(leg.compartment),
      stickers: pickStickers(leg.to), note: '', mood: '', source,
    };
  });
}

export function withYear(d: Draft, year: number): Draft {
  return d.julian ? { ...d, date: toISODate(dateFromJulian(year, d.julian)) } : d;
}
