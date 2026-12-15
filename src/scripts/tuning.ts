import type { JsonLevel } from './JsonLevelType';

export type Tuning = {
  wind: number;
  angle: number;
  power: number;
  ammunition: number;
};

/** Read the tunable parameters of the current level. */
export function readTuning(level: JsonLevel): Tuning {
  const bear = level.characterList.find((character) => character.name === 'Grizzly');
  return {
    wind: level.wind ?? 0,
    angle: bear?.throwAngle ?? 30,
    power: bear?.throwPower ?? 30,
    ammunition: bear?.throwAmmunition ?? 0,
  };
}

/** Return a copy of the level with the tuning applied (original untouched). */
export function applyTuningToLevel(level: JsonLevel, tuning: Tuning): JsonLevel {
  return {
    ...level,
    wind: tuning.wind,
    characterList: level.characterList.map((character) =>
      character.name === 'Grizzly'
        ? {
            ...character,
            throwAngle: tuning.angle,
            throwPower: tuning.power,
            throwAmmunition: tuning.ammunition,
          }
        : character,
    ),
  };
}
