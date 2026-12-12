// Parser for IATA Bar Coded Boarding Pass (BCBP, Resolution 792) data,
// as stored in the PDF417 / Aztec / QR code on boarding passes.
//
// PRIVACY: the passenger name and booking reference (PNR) are read past
// and never returned. Only route, flight, date, seat and cabin leave this file.

import type { CabinClass } from './types';

export interface ParsedLeg {
  from: string;
  to: string;
  carrier: string;
  flightNumber: string;
  julianDay: number;     // day of year 1–366; the barcode stores no year
  compartment: string;
  seat: string;
}

export interface ParsedPass {
  legs: ParsedLeg[];
  /** Last digit of the year the pass was issued, when the airline includes it. */
  issueYearDigit?: number;
  issueJulian?: number;
}

export class BcbpError extends Error {}

export function parseBcbp(input: string): ParsedPass {
  const raw = input.replace(/^\]L2|^\]z\d|^\]Q\d/, ''); // strip symbology identifiers some scanners add
  if (raw.length < 58 || raw[0] !== 'M') throw new BcbpError('This barcode is not a boarding pass.');
  const legCount = parseInt(raw[1], 10);
  if (!(legCount >= 1 && legCount <= 4)) throw new BcbpError('Could not read the number of flights on this pass.');

  // 0 'M' | 1 legs | 2–21 name (skipped) | 22 e-ticket indicator
  let pos = 23;
  const legs: ParsedLeg[] = [];
  let issueYearDigit: number | undefined;
  let issueJulian: number | undefined;

  for (let i = 0; i < legCount; i++) {
    if (raw.length < pos + 35) break;
    // pos..pos+7 is the booking reference: skipped on purpose.
    const from = raw.slice(pos + 7, pos + 10).trim();
    const to = raw.slice(pos + 10, pos + 13).trim();
    const carrier = raw.slice(pos + 13, pos + 16).trim();
    const flight = raw.slice(pos + 16, pos + 21).trim();
    const julian = parseInt(raw.slice(pos + 21, pos + 24), 10);
    const compartment = raw.slice(pos + 24, pos + 25).trim();
    const seat = raw.slice(pos + 25, pos + 29).trim();
    const condSize = parseInt(raw.slice(pos + 35, pos + 37), 16);
    pos += 37;
    const cond = Number.isFinite(condSize) ? raw.slice(pos, pos + condSize) : '';
    pos += Number.isFinite(condSize) ? condSize : 0;

    if (i === 0 && cond[0] === '>') {
      // '>' version(1) uniqueSize(2) paxDescription(1) checkinSource(1) bpSource(1) issueDate(4: Y DDD)
      const issue = cond.slice(7, 11);
      if (/^\d{4}$/.test(issue)) {
        issueYearDigit = parseInt(issue[0], 10);
        issueJulian = parseInt(issue.slice(1), 10);
      }
    }

    if (!/^[A-Z]{3}$/.test(from) || !/^[A-Z]{3}$/.test(to)) throw new BcbpError('Could not find the airport codes on this pass.');
    if (!(julian >= 1 && julian <= 366)) throw new BcbpError('Could not find the flight date on this pass.');

    legs.push({
      from, to, carrier,
      flightNumber: flight.replace(/^0+(?=\d)/, ''),
      julianDay: julian,
      compartment,
      seat: cleanSeat(seat),
    });
  }
  if (!legs.length) throw new BcbpError('No flights found on this pass.');
  return { legs, issueYearDigit, issueJulian };
}

function cleanSeat(s: string): string {
  const m = s.match(/^0*(\d{1,3}[A-Z])$/);
  if (m) return m[1];
  return /(INF|GATE|STBY|NIL)/.test(s) || !s ? '' : s; // infant, assigned at gate, standby
}

export function cabinFromCompartment(code: string): CabinClass {
  const c = code.toUpperCase();
  if ('FA'.includes(c) && c) return 'First';
  if ('JCDIZR'.includes(c) && c) return 'Business';
  if (c === 'W') return 'Premium Economy';
  return c ? 'Economy' : '';
}

export function formatFlight(carrier: string, number: string): string {
  return `${carrier} ${number}`.trim();
}

function isLeap(y: number) { return (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0; }

export function dateFromJulian(year: number, day: number): Date {
  return new Date(Date.UTC(year, 0, day));
}

export function toISODate(d: Date): string {
  return d.toISOString().slice(0, 10);
}

/**
 * The barcode has a day of the year but no year. Propose the most likely one;
 * the user always confirms it on the new-stub screen.
 */
export function proposeYear(julianDay: number, today: Date, issueYearDigit?: number, issueJulian?: number): number {
  const thisYear = today.getFullYear();
  if (issueYearDigit !== undefined) {
    // Most recent year ending in that digit, not in the future.
    let issueYear = thisYear - ((thisYear - issueYearDigit) % 10 + 10) % 10;
    // Flights happen on or after the day the pass was issued.
    let y = issueJulian !== undefined && julianDay < issueJulian ? issueYear + 1 : issueYear;
    if (julianDay === 366 && !isLeap(y)) y = issueYear;
    return y;
  }
  // Passes are scanned after the flight, or at most a couple of days before it.
  const soon = new Date(today.getTime() + 2 * 86400000);
  let y = thisYear;
  if (dateFromJulian(y, julianDay) > soon) y -= 1;
  while (julianDay === 366 && !isLeap(y)) y -= 1;
  return y;
}
