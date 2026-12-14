import { describe, expect, it } from 'vitest';
import { computeVelocity, degToRad, nextProjectilePosition } from './ballistics';

describe('degToRad', () => {
  it('converts degrees to radians', () => {
    expect(degToRad(0)).toBe(0);
    expect(degToRad(90)).toBeCloseTo(Math.PI / 2);
    expect(degToRad(180)).toBeCloseTo(Math.PI);
  });
});

describe('computeVelocity', () => {
  it('projects a horizontal launch', () => {
    const velocity = computeVelocity(0, 10);
    expect(velocity.x).toBeCloseTo(10);
    expect(velocity.y).toBeCloseTo(0);
    expect(velocity.normalizedX).toBeCloseTo(1);
    expect(velocity.normalizedY).toBeCloseTo(0);
  });

  it('projects a vertical launch', () => {
    const velocity = computeVelocity(90, 10);
    expect(velocity.x).toBeCloseTo(0);
    expect(velocity.y).toBeCloseTo(10);
    expect(velocity.normalizedX).toBeCloseTo(0);
    expect(velocity.normalizedY).toBeCloseTo(1);
  });

  it('projects a 45 degree launch', () => {
    const velocity = computeVelocity(45, 10);
    expect(velocity.x).toBeCloseTo(Math.SQRT1_2 * 10);
    expect(velocity.y).toBeCloseTo(Math.SQRT1_2 * 10);
  });
});

describe('nextProjectilePosition', () => {
  it('returns the start position at t=0', () => {
    expect(
      nextProjectilePosition({ x: 100, y: 200, velocityX: 10, velocityY: 20, time: 0 }),
    ).toEqual({ x: 100, y: 200 });
  });

  it('applies horizontal speed', () => {
    expect(
      nextProjectilePosition({ x: 100, y: 200, velocityX: 10, velocityY: 0, time: 2 }),
    ).toEqual({ x: 120, y: 220 });
  });

  it('applies gravity and upward speed', () => {
    expect(nextProjectilePosition({ x: 0, y: 200, velocityX: 0, velocityY: 10, time: 1 })).toEqual({
      x: 0,
      y: 195,
    });
  });

  it('rounds to whole pixels', () => {
    expect(nextProjectilePosition({ x: 100, y: 0, velocityX: 3, velocityY: 0, time: 0.5 })).toEqual(
      { x: 102, y: 1 },
    );
  });
});
