import { describe, expect, it } from 'vitest';
import { computeVelocity, degToRad, stepProjectile } from './ballistics';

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

describe('stepProjectile', () => {
  it('does not move at dt=0', () => {
    expect(stepProjectile({ x: 100, y: 200, velocityX: 10, velocityY: -20 }, 0, 10)).toEqual({
      x: 100,
      y: 200,
      velocityX: 10,
      velocityY: -20,
    });
  });

  it('applies horizontal velocity', () => {
    const next = stepProjectile({ x: 100, y: 200, velocityX: 10, velocityY: 0 }, 2, 0);
    expect(next.x).toBe(120);
    expect(next.y).toBe(200);
  });

  it('applies gravity and upward speed', () => {
    const next = stepProjectile({ x: 0, y: 200, velocityX: 0, velocityY: -10 }, 1, 10);
    expect(next.y).toBeCloseTo(195);
    expect(next.velocityY).toBeCloseTo(0);
  });

  it('accumulates vertical velocity over steps', () => {
    let state = { x: 0, y: 0, velocityX: 0, velocityY: 0 };
    state = stepProjectile(state, 1, 10);
    state = stepProjectile(state, 1, 10);
    expect(state.velocityY).toBe(20);
    expect(state.y).toBe(20);
  });

  it('applies horizontal wind acceleration', () => {
    const next = stepProjectile({ x: 0, y: 0, velocityX: 10, velocityY: 0 }, 2, 0, 1);
    expect(next.x).toBe(22);
    expect(next.velocityX).toBe(12);
  });
});
