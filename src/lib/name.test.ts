import { describe, expect, it } from 'vitest';
import { friendlyName, possessive, stubName } from './name';

describe('names', () => {
  it('prints airline style, surname first', () => expect(stubName('Alexander', 'Otaza')).toBe('OTAZA / ALEXANDER'));
  it('works with only one part', () => {
    expect(stubName('Alexander', '')).toBe('ALEXANDER');
    expect(stubName('', 'Otaza')).toBe('OTAZA');
    expect(stubName('  ', '')).toBe('');
  });
  it('uses the first name for friendly lines', () => {
    expect(friendlyName('alexander', 'Otaza')).toBe('Alexander');
    expect(possessive('Alexander')).toBe("Alexander's");
    expect(possessive('James')).toBe("James'");
  });
});
