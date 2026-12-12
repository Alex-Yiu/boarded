import { getAirport } from './airports';
import { resolveTheme, type ThemeDef } from './themes';

export function themeForAirport(code: string): ThemeDef {
  return resolveTheme(getAirport(code)?.theme);
}

export function randomTilt(): number {
  return Math.round((Math.random() * 24 - 12) * 10) / 10; // −12° to +12°
}
