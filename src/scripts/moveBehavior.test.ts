import { describe, expect, it } from 'vitest';
import {
  MoveByBounce,
  MoveByBounceRightLeft,
  MoveFromRightToleft,
  MoveFromTopToGround,
  MoveNot,
  MoveRightLeft,
  MoveWind,
} from './MoveBehavior';

describe('MoveNot', () => {
  it('keeps the position', () => {
    expect(new MoveNot().move(12, 34)).toEqual([12, 34]);
  });
});

describe('MoveRightLeft', () => {
  it('moves left inside the patrol range', () => {
    expect(new MoveRightLeft().move(600, 100)).toEqual([598, 100]);
  });

  it('bounces off the left boundary', () => {
    const move = new MoveRightLeft();
    move.move(600, 0); // direction = 1 (moving left)
    expect(move.move(548, 0)).toEqual([550, 0]);
    expect(move.move(550, 0)).toEqual([552, 0]);
  });

  it('bounces off the right boundary', () => {
    const move = new MoveRightLeft();
    move.move(600, 0);
    move.move(548, 0); // now moving right
    expect(move.move(776, 0)).toEqual([774, 0]);
    expect(move.move(774, 0)).toEqual([772, 0]);
  });
});

describe('MoveByBounce', () => {
  it('bounces vertically around its start', () => {
    const move = new MoveByBounce();
    const offsets: number[] = [];
    for (let i = 0; i < 30; i++) {
      offsets.push(move.move(0, 0)[1]);
    }
    expect(Math.max(...offsets)).toBe(2);
    expect(Math.min(...offsets)).toBe(-2);
  });
});

describe('MoveByBounceRightLeft', () => {
  it('moves one pixel at a time and bounces off its ranges', () => {
    const move = new MoveByBounceRightLeft();
    expect(move.move(0, 0)).toEqual([1, 2]);
    expect(move.move(1, 2)).toEqual([2, 4]);

    move.rangeX = 62;
    move.directionX = 1;
    expect(move.move(0, 0)).toEqual([-1, 2]);

    move.rangeY = 12;
    move.directionY = 1;
    expect(move.move(0, 0)).toEqual([-1, -2]);
  });
});

describe('MoveFromRightToleft', () => {
  it('moves one pixel left', () => {
    expect(new MoveFromRightToleft().move(800, 100)).toEqual([799, 100]);
  });
});

describe('MoveWind', () => {
  it('drifts left and falls, wrapping on both axes', () => {
    const move = new MoveWind();
    expect(move.move(100, 50)).toEqual([99, 51]);
    expect(move.move(-33, 50)).toEqual([800, 51]);
    expect(move.move(100, 621)).toEqual([99, -60]);
  });
});

describe('MoveFromTopToGround', () => {
  it('falls to the ground and stays there', () => {
    const move = new MoveFromTopToGround();
    let x = 100;
    let y = 0;
    for (let i = 0; i < 1000; i++) {
      [x, y] = move.move(x, y);
    }
    expect(y).toBe(500);

    const before = x;
    [x, y] = move.move(x, y);
    expect(y).toBe(500);
    expect(Number.isFinite(x)).toBe(true);
    expect(Math.abs(x - before)).toBeLessThanOrEqual(1);
  });
});
