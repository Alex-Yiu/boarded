import { describe, expect, it } from 'vitest';
import { stickerThemeFor, THEMES } from './themes';

describe('sticker theme suggestions', () => {
  it('suggests Snow for winter trips to cold places', () => {
    expect(stickerThemeFor(THEMES.city, 'JP', '2026-12-20').id).toBe('snow');
    expect(stickerThemeFor(THEMES.city, 'KR', '2027-02-02').id).toBe('snow');
    expect(stickerThemeFor(THEMES.default, 'DE', '2026-01-15').id).toBe('snow');
    expect(stickerThemeFor(THEMES.mountain, 'NZ', '2026-07-10').id).toBe('snow');
  });
  it('keeps the normal theme otherwise', () => {
    expect(stickerThemeFor(THEMES.city, 'JP', '2026-06-20').id).toBe('city');
    expect(stickerThemeFor(THEMES.city, 'SG', '2026-12-20').id).toBe('city');
    expect(stickerThemeFor(THEMES.historic, 'IT', '2026-01-10').id).toBe('historic');
    expect(stickerThemeFor(THEMES.tropical, 'US', '2026-01-10').id).toBe('tropical');
  });
});
