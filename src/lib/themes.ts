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

export const THEMES: Record<'tropical' | 'city' | 'mountain' | 'default', ThemeDef> = {
  tropical: { id: 'tropical', label: 'Tropical', vibe: 'Tropical', accent: '#0f8a7e', accent2: '#f6dba6', ink: '#0b4f49',
    stickers: ['tropical-whaleshark', 'tropical-coconut', 'tropical-palm', 'tropical-snorkel', 'tropical-wave', 'tropical-scooter', 'tropical-zipline', 'tropical-sun'] },
  city: { id: 'city', label: 'City', vibe: 'Big City', accent: '#2c3448', accent2: '#ffc83a', ink: '#1a2031',
    stickers: ['city-taxi', 'city-skyline', 'city-neon', 'city-coffee'] },
  mountain: { id: 'mountain', label: 'Mountain', vibe: 'Mountain', accent: '#2d6a47', accent2: '#cfe8b4', ink: '#103b22',
    stickers: ['mountain-snow', 'mountain-pine', 'mountain-fire', 'mountain-peak', 'mountain-ski', 'mountain-snowboard', 'mountain-boot'] },
  default: { id: 'default', label: 'Classic', vibe: 'Free-spirited', accent: '#16181d', accent2: '#ffd3cb', ink: '#7a1410',
    stickers: ['default-plane', 'default-suitcase', 'default-passport'] },
};

/** Themes with stickers in v1. Snow and Historic airports are tagged but use Classic until those sets ship. */
export function resolveTheme(tag: ThemeId | '' | undefined): ThemeDef {
  return tag && tag in THEMES ? THEMES[tag as keyof typeof THEMES] : THEMES.default;
}
