import type { ThemeId } from './types';

export interface ThemeDef {
  id: ThemeId;
  label: string;
  vibe: string;     // used in the Wrap: "You were a ___ traveler"
  accent: string;   // tints the stub header strip
  accent2: string;
  ink: string;
  stickers: string[];
}

export const THEMES: Record<'tropical' | 'city' | 'mountain' | 'snow' | 'historic' | 'default', ThemeDef> = {
  tropical: { id: 'tropical', label: 'Tropical', vibe: 'Tropical', accent: '#0f8a7e', accent2: '#f6dba6', ink: '#0b4f49',
    stickers: ['tropical-whaleshark', 'tropical-coconut', 'tropical-palm', 'tropical-snorkel', 'tropical-wave', 'tropical-scooter', 'tropical-zipline', 'tropical-sun'] },
  city: { id: 'city', label: 'City', vibe: 'Big City', accent: '#2c3448', accent2: '#ffc83a', ink: '#1a2031',
    stickers: ['city-taxi', 'city-skyline', 'city-neon', 'city-coffee'] },
  mountain: { id: 'mountain', label: 'Mountain', vibe: 'Mountain', accent: '#2d6a47', accent2: '#cfe8b4', ink: '#103b22',
    stickers: ['mountain-snow', 'mountain-pine', 'mountain-fire', 'mountain-peak', 'mountain-ski', 'mountain-snowboard', 'mountain-boot'] },
  snow: { id: 'snow', label: 'Snow', vibe: 'Winter', accent: '#3d6fb6', accent2: '#dcefff', ink: '#1f3561',
    stickers: ['snow-flake', 'snow-cocoa', 'snow-beanie', 'snow-mitten', 'snow-cabin', 'snow-aurora', 'snow-gondola', 'snow-onsen'] },
  historic: { id: 'historic', label: 'Historic', vibe: 'Old-world', accent: '#9e4726', accent2: '#fbe3bd', ink: '#3b2a1e',
    stickers: ['historic-pagoda', 'historic-castle', 'historic-torii', 'historic-columns', 'historic-oldtown', 'historic-lantern', 'historic-pyramids', 'historic-map'] },
  default: { id: 'default', label: 'Classic', vibe: 'Free-spirited', accent: '#16181d', accent2: '#ffd3cb', ink: '#7a1410',
    stickers: ['default-plane', 'default-suitcase', 'default-passport'] },
};

/** The theme an airport is tagged with; untagged airports use Classic. */
export function resolveTheme(tag: ThemeId | '' | undefined): ThemeDef {
  return tag && tag in THEMES ? THEMES[tag as keyof typeof THEMES] : THEMES.default;
}

// Winter: flights to snowy places in their cold months also suggest the Snow pack first.
const NORTH_SNOW = new Set('JP KR KP CN MN RU KZ KG UZ US CA IS NO SE FI DK EE LV LT PL DE AT CH LI FR BE NL LU GB IE IT CZ SK HU SI HR BA RS ME AL MK BG RO MD UA BY GE AM AZ TR'.split(' '));
const SOUTH_SNOW = new Set(['NZ', 'CL', 'AR']);

/** Theme whose stickers to suggest for a flight: the airport's own, or Snow for a winter trip somewhere cold. */
export function stickerThemeFor(theme: ThemeDef, country: string | undefined, date: string): ThemeDef {
  if (!country || theme.id === 'snow' || theme.id === 'historic' || theme.id === 'tropical') return theme;
  const m = +date.slice(5, 7);
  const winter = NORTH_SNOW.has(country) ? (m === 12 || m <= 2) : SOUTH_SNOW.has(country) ? (m >= 6 && m <= 8) : false;
  return winter ? THEMES.snow : theme;
}
