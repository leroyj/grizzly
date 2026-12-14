export const MIN_POWER = 15;
export const MAX_POWER = 30;
export const POWER_BAR_START_X = 30;
export const POWER_BAR_END_X = 233;

/**
 * Map the power value onto the orange slot. The value is clamped so the red
 * bar can never extend past the slot, which was the bug in issue #30.
 */
export function powerBarEndX(power: number): number {
  const clamped = Math.min(MAX_POWER, Math.max(MIN_POWER, power));
  const ratio = (clamped - MIN_POWER) / (MAX_POWER - MIN_POWER);
  return POWER_BAR_START_X + ratio * (POWER_BAR_END_X - POWER_BAR_START_X);
}
