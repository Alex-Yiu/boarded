import { useLiveQuery } from 'dexie-react-hooks';
import { getMeta, setMeta } from './db';

export const MAX_NAME = 24;

export function cleanName(s: string) {
  return s.replace(/\s+/g, ' ').trim().slice(0, MAX_NAME);
}

/** The traveler's own name (typed by them) and whether it may appear on shared images. */
export function useTraveler() {
  const name = useLiveQuery(() => getMeta<string>('travelerName'), [], '') ?? '';
  const showOnShares = useLiveQuery(() => getMeta<boolean>('showNameOnShares'), [], false) ?? false;
  return { name, showOnShares };
}

export const saveTravelerName = (n: string) => setMeta('travelerName', cleanName(n));
export const saveShowOnShares = (b: boolean) => setMeta('showNameOnShares', b);

/** "Stefan" -> "Stefan's", "Juan + Maria" -> "Juan + Maria's", "Gus" -> "Gus'" */
export function possessive(n: string) {
  return /s$/i.test(n) ? `${n}'` : `${n}'s`;
}
