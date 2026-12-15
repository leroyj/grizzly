import { describe, expect, it } from 'vitest';
import level1 from '../levels/level1.json';
import level2 from '../levels/level2.json';
import level3 from '../levels/level3.json';
import level4 from '../levels/level4.json';
import level5 from '../levels/level5.json';
import level6 from '../levels/level6.json';
import level7 from '../levels/level7.json';
import { validateLevel } from './LevelSchema';

const allLevels = [level1, level2, level3, level4, level5, level6, level7];

const clone = <T>(value: T): T => JSON.parse(JSON.stringify(value));

const asMutableLevel = (level: unknown) =>
  clone(level) as unknown as { characterList: Array<Record<string, unknown>> };

describe('validateLevel', () => {
  it('accepts every bundled level', () => {
    for (const [index, level] of allLevels.entries()) {
      const validated = validateLevel(level, `level${index + 1}`);
      expect(validated.characterList.length).toBeGreaterThan(0);
    }
  });

  it('rejects an unknown move behavior, including prototype keys', () => {
    for (const name of ['__proto__', 'constructor', 'toString', 'FlyAway']) {
      const level = asMutableLevel(level1);
      level.characterList[1].moveBehavior = name;
      expect(() => validateLevel(level)).toThrow(/unknown move behavior/i);
    }
  });

  it('rejects an unknown throw behavior', () => {
    const level = asMutableLevel(level1);
    level.characterList[1].throwBehavior = 'constructor';
    expect(() => validateLevel(level)).toThrow(/unknown throw behavior/i);
  });

  it('rejects an image path that is not a site-relative asset', () => {
    for (const path of ['javascript:alert(1)', 'https://evil.example/x.png', '/x.svg?q=1']) {
      const level = asMutableLevel(level1);
      level.characterList[1].imagePath = path;
      expect(() => validateLevel(level)).toThrow(/asset path/i);
    }
  });

  it('rejects a missing required field', () => {
    const level = asMutableLevel(level1);
    delete level.characterList[1].name;
    expect(() => validateLevel(level)).toThrow(/name/);
  });

  it('rejects a malformed character list', () => {
    const level = clone(level1) as unknown as Record<string, unknown>;
    level['characterList'] = [];
    expect(() => validateLevel(level)).toThrow(/characterList/);
  });

  it('rejects non-object input', () => {
    expect(() => validateLevel(null)).toThrow(/object/i);
    expect(() => validateLevel('level')).toThrow(/object/i);
  });

  it('accepts and preserves the optional tutorial flag', () => {
    expect(validateLevel(level1).tutorial).toBe(true);
  });

  it('rejects a non-boolean tutorial flag', () => {
    const level = clone(level1) as unknown as Record<string, unknown>;
    level['tutorial'] = 'yes';
    expect(() => validateLevel(level)).toThrow(/tutorial/);
  });

  it('accepts and preserves wind', () => {
    expect(validateLevel(level7).wind).toBe(-0.25);
  });

  it('rejects a non-numeric wind', () => {
    const level = clone(level7) as unknown as Record<string, unknown>;
    level['wind'] = 'strong';
    expect(() => validateLevel(level)).toThrow(/wind/i);
  });

  it('rejects a non-boolean spin flag', () => {
    const level = asMutableLevel(level7);
    level.characterList[0].spin = 'yes';
    expect(() => validateLevel(level)).toThrow(/spin/i);
  });

  it('places level 5 targets on the set and parachutes level 6 lemmings', () => {
    const level5Validated = validateLevel(level5);
    expect(
      level5Validated.characterList.find((c) => c.name === 'Lemming1')?.positionY,
    ).toBeGreaterThan(400);

    const level6Validated = validateLevel(level6);
    expect(level6Validated.characterList.find((c) => c.name === 'Lemming1')?.imagePath).toBe(
      '/lemming-parachute.png',
    );
  });

  it('gives level 7 six coloured leaves and a spinning lemming', () => {
    const level7Validated = validateLevel(level7);
    expect(level7Validated.characterList.filter((c) => c.name.startsWith('Leaf')).length).toBe(6);
    expect(level7Validated.characterList.find((c) => c.name === 'Wind lemming')?.spin).toBe(true);
  });

  it('rejects an unknown hit sound', () => {
    const level = asMutableLevel(level1);
    level.characterList[1].hitSound = 'kazoo';
    expect(() => validateLevel(level)).toThrow(/hit sound/i);
  });

  it('assigns the expected hit sounds to targets', () => {
    const level3Validated = validateLevel(level3);
    expect(level3Validated.characterList.find((c) => c.name === 'Chicken')?.hitSound).toBe(
      'chicken',
    );
    expect(level3Validated.characterList.find((c) => c.name === 'Lemming1')?.hitSound).toBe(
      'lemming',
    );

    const level4Validated = validateLevel(level4);
    expect(level4Validated.characterList.find((c) => c.name === 'Zenithal drop')?.hitSound).toBe(
      'zenithal',
    );

    const level5Validated = validateLevel(level5);
    expect(level5Validated.characterList.find((c) => c.name === 'Chicken1')?.hitSound).toBe(
      'chicken',
    );

    const level6Validated = validateLevel(level6);
    expect(level6Validated.characterList.find((c) => c.name === 'Zenithal1')?.hitSound).toBe(
      'zenithal',
    );
  });

  it('rejects an unknown hazard', () => {
    const level = asMutableLevel(level6);
    level.characterList[0].hazard = 'ufo';
    expect(() => validateLevel(level)).toThrow(/hazard/i);
  });

  it('wires the requested hazards on levels 3, 6 and 7', () => {
    const level3Validated = validateLevel(level3);
    expect(level3Validated.characterList.find((c) => c.name === 'Chicken')?.hazard).toBe(
      'dropOnBear',
    );

    const level6Validated = validateLevel(level6);
    expect(level6Validated.characterList.find((c) => c.name === 'Zenithal1')?.hazard).toBe(
      'explode',
    );
    expect(level6Validated.characterList.find((c) => c.name === 'Lemming1')?.hazard).toBe(
      'runToWindow',
    );

    const level7Validated = validateLevel(level7);
    expect(level7Validated.characterList.find((c) => c.name === 'Wind lemming')?.hazard).toBe(
      'runToWindow',
    );
  });

  it('makes the level 7 wind lemming hittable', () => {
    const wind = validateLevel(level7).characterList.find((c) => c.name === 'Wind lemming');
    expect(wind?.collisionDetection).toBe(true);
    expect(wind?.pointsToScore).toBeGreaterThan(0);
    expect(wind?.hitSound).toBe('lemming');
  });
});
