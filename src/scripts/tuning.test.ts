import { describe, expect, it } from 'vitest';
import level1 from '../levels/level1.json';
import level7 from '../levels/level7.json';
import { validateLevel } from './LevelSchema';
import { applyTuningToLevel, readTuning } from './tuning';

describe('tuning', () => {
  it('reads the current settings', () => {
    const level = validateLevel(level1);
    const tuning = readTuning(level);
    expect(tuning.angle).toBe(30);
    expect(tuning.power).toBe(30);
    expect(tuning.ammunition).toBe(3);
    expect(tuning.wind).toBe(0);
  });

  it('reads the wind of a windy level', () => {
    expect(readTuning(validateLevel(level7)).wind).toBe(-0.25);
  });

  it('applies tuning to the Grizzly without touching the original', () => {
    const level = validateLevel(level1);
    const tuned = applyTuningToLevel(level, { wind: -0.5, angle: 45, power: 22, ammunition: 9 });
    const bear = tuned.characterList.find((c) => c.name === 'Grizzly');
    expect(tuned.wind).toBe(-0.5);
    expect(bear?.throwAngle).toBe(45);
    expect(bear?.throwPower).toBe(22);
    expect(bear?.throwAmmunition).toBe(9);

    const originalBear = level.characterList.find((c) => c.name === 'Grizzly');
    expect(originalBear?.throwAngle).toBe(30);
    expect(level.wind).toBeUndefined();
  });

  it('round-trips through the level schema', () => {
    const level = validateLevel(level7);
    const tuned = applyTuningToLevel(level, readTuning(level));
    expect(() => validateLevel(tuned)).not.toThrow();
  });
});
