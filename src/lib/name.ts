import { useLiveQuery } from 'dexie-react-hooks';
import { getMeta, setMeta } from './db';

export const MAX_NAME = 36;   // a whole name as printed on one stub
export const MAX_PART = 20;   // first or last name

export function cleanName(s: string, max = MAX_NAME) {
  return s.replace(/\s+/g, ' ').trim().slice(0, max);
}

/**
 * Airline style, as on real boarding passes: SURNAME / GIVEN NAME.
 * "Alexander", "Otaza" -> "OTAZA / ALEXANDER". With only one part, just that part.
 */
export function stubName(first: string, last: string) {
  const f = cleanName(first, MAX_PART).toUpperCase(), l = cleanName(last, MAX_PART).toUpperCase();
  return f && l ? `${l} / ${f}` : f || l;
}

/** For friendly lines like "Alexander's 2026": first name in normal case. */
export function friendlyName(first: string, last: string) {
  const n = cleanName(first, MAX_PART) || cleanName(last, MAX_PART);
  return n ? n.charAt(0).toUpperCase() + n.slice(1) : '';
}

/**
 * The traveler's own name, typed by them (never read from a barcode),
 * and whether it may appear on shared images.
 */
export function useTraveler() {
  const first = useLiveQuery(async () => (await getMeta<string>('travelerFirst')) ?? (await getMeta<string>('travelerName')) ?? '', [], '') ?? '';
  const last = useLiveQuery(() => getMeta<string>('travelerLast'), [], '') ?? '';
  const showOnShares = useLiveQuery(() => getMeta<boolean>('showNameOnShares'), [], false) ?? false;
  return { first, last, name: stubName(first, last), friendly: friendlyName(first, last), showOnShares };
}

export async function saveTravelerParts(first: string, last: string) {
  await setMeta('travelerFirst', cleanName(first, MAX_PART));
  await setMeta('travelerLast', cleanName(last, MAX_PART));
}
export const saveShowOnShares = (b: boolean) => setMeta('showNameOnShares', b);

/** "Alexander" -> "Alexander's", "James" -> "James'" */
export function possessive(n: string) {
  return /s$/i.test(n) ? `${n}'` : `${n}'s`;
}
