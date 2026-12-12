import { getAirport } from './airports';
import { resolveTheme, type ThemeDef } from './themes';
import type { PlacedSticker } from './types';

export function themeForAirport(code: string): ThemeDef {
  return resolveTheme(getAirport(code)?.theme);
}

export function randomTilt(): number {
  return Math.round((Math.random() * 24 - 12) * 10) / 10; // −12° to +12°
}

/** 2–3 stickers from the destination's theme, each with a saved tilt. */
export function pickStickers(destination: string): PlacedSticker[] {
  const theme = themeForAirport(destination);
  const pool = [...theme.stickers].sort(() => Math.random() - 0.5);
  const n = Math.random() < 0.5 ? 2 : 3;
  return pool.slice(0, n).map(id => ({ id, theme: theme.id, tilt: randomTilt() }));
}
