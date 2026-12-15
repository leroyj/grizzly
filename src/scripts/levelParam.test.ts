import { describe, expect, it } from 'vitest';
import { levelIndexFromSearch } from './levelParam';

describe('levelIndexFromSearch', () => {
  it('maps a 1-based level number to a 0-based index', () => {
    expect(levelIndexFromSearch('?level=1', 7)).toBe(0);
    expect(levelIndexFromSearch('?level=3', 7)).toBe(2);
    expect(levelIndexFromSearch('?level=7', 7)).toBe(6);
  });

  it('falls back to the first level for missing or invalid values', () => {
    expect(levelIndexFromSearch('', 7)).toBe(0);
    expect(levelIndexFromSearch('?level=', 7)).toBe(0);
    expect(levelIndexFromSearch('?level=abc', 7)).toBe(0);
    expect(levelIndexFromSearch('?level=0', 7)).toBe(0);
    expect(levelIndexFromSearch('?level=-2', 7)).toBe(0);
    expect(levelIndexFromSearch('?level=99', 7)).toBe(0);
  });

  it('handles the level count itself', () => {
    expect(levelIndexFromSearch('?level=1', 0)).toBe(0);
    expect(levelIndexFromSearch('?level=2', 1)).toBe(0);
  });
});
