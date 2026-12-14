import { describe, expect, it } from 'vitest';
import { MAX_POWER, MIN_POWER, POWER_BAR_END_X, POWER_BAR_START_X, powerBarEndX } from './aiming';

describe('powerBarEndX', () => {
  it('starts at the slot start for minimum power', () => {
    expect(powerBarEndX(MIN_POWER)).toBe(POWER_BAR_START_X);
  });

  it('ends at the slot end for maximum power', () => {
    expect(powerBarEndX(MAX_POWER)).toBe(POWER_BAR_END_X);
  });

  it('maps the middle of the range to the middle of the slot', () => {
    expect(powerBarEndX((MIN_POWER + MAX_POWER) / 2)).toBeCloseTo(
      (POWER_BAR_START_X + POWER_BAR_END_X) / 2,
    );
  });

  it('clamps power outside the allowed range', () => {
    expect(powerBarEndX(MIN_POWER - 5)).toBe(POWER_BAR_START_X);
    expect(powerBarEndX(MAX_POWER + 5)).toBe(POWER_BAR_END_X);
  });
});
