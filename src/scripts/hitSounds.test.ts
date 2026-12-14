import { describe, expect, it } from 'vitest';
import { HIT_SOUNDS, isHitSound } from './hitSounds';

describe('isHitSound', () => {
  it('accepts every supported hit sound', () => {
    for (const sound of HIT_SOUNDS) {
      expect(isHitSound(sound)).toBe(true);
    }
  });

  it('rejects unknown values', () => {
    for (const value of ['kazoo', '', null, undefined, 42, {}]) {
      expect(isHitSound(value)).toBe(false);
    }
  });
});
