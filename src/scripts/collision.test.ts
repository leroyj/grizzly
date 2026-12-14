import { describe, expect, it } from 'vitest';
import { boxesOverlap, spriteBox } from './collision';

const box = (x: number, y: number, width: number, height: number) => ({ x, y, width, height });

describe('boxesOverlap', () => {
  it('detects an overlap', () => {
    expect(boxesOverlap(box(0, 0, 10, 10), box(5, 5, 10, 10))).toBe(true);
  });

  it('detects containment', () => {
    expect(boxesOverlap(box(0, 0, 10, 10), box(2, 2, 3, 3))).toBe(true);
  });

  it('does not treat touching edges as an overlap', () => {
    expect(boxesOverlap(box(0, 0, 10, 10), box(10, 0, 10, 10))).toBe(false);
    expect(boxesOverlap(box(0, 0, 10, 10), box(0, 10, 10, 10))).toBe(false);
  });

  it('detects separation on either axis', () => {
    expect(boxesOverlap(box(0, 0, 10, 10), box(20, 0, 10, 10))).toBe(false);
    expect(boxesOverlap(box(0, 0, 10, 10), box(0, 20, 10, 10))).toBe(false);
  });
});

describe('spriteBox', () => {
  it('uses one frame width and the full image height', () => {
    expect(spriteBox(5, 7, 800, 100, 8)).toEqual({ x: 5, y: 7, width: 100, height: 100 });
  });

  it('shrinks around the frame centre when scaled', () => {
    expect(spriteBox(5, 7, 800, 100, 8, 0.5)).toEqual({ x: 30, y: 32, width: 50, height: 50 });
  });
});
