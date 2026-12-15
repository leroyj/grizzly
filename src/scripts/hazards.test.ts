import { describe, expect, it } from 'vitest';
import { HAZARDS, isHazard } from './hazards';

describe('isHazard', () => {
  it('accepts every supported hazard', () => {
    for (const hazard of HAZARDS) {
      expect(isHazard(hazard)).toBe(true);
    }
  });

  it('rejects unknown values', () => {
    for (const value of ['ufo', '', null, undefined, 7, {}]) {
      expect(isHazard(value)).toBe(false);
    }
  });
});
