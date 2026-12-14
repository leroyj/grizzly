import { describe, expect, it } from 'vitest';
import { formatScore } from './formatting';

describe('formatScore', () => {
  it('pads the score to five digits', () => {
    expect(formatScore(0)).toBe('00000');
    expect(formatScore(42)).toBe('00042');
    expect(formatScore(99999)).toBe('99999');
  });

  it('does not truncate longer scores', () => {
    expect(formatScore(123456)).toBe('123456');
  });
});
