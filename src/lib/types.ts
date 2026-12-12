export type ThemeId = 'tropical' | 'city' | 'mountain' | 'snow' | 'historic' | 'default';
export type CabinClass = 'Economy' | 'Premium Economy' | 'Business' | 'First' | '';

export interface PlacedSticker {
  id: string;      // sticker id, e.g. "tropical-coconut"
  theme: ThemeId | 'rare';
  tilt: number;    // degrees, saved so the stub looks the same every time
}

export interface Stub {
  id: string;
  from: string;    // IATA code
  to: string;
  date: string;    // YYYY-MM-DD
  flightNo: string; // "PR 2524"
  seat: string;    // "12A"
  cabinClass: CabinClass;
  stickers: PlacedSticker[];
  photo?: Blob;
  note: string;
  /** Name printed on this stub only. Empty = use the name from settings. Typed by the user, never read from the barcode. */
  travelerName?: string;
  mood: string;
  source: 'scan' | 'manual' | 'sample';
  createdAt: number;
}

export interface Badge { id: string; unlockedAt: number }
export interface Meta { key: string; value: unknown }
