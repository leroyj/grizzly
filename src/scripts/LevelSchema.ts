import type { JsonCharacter, JsonLevel } from './JsonLevelType';
import { HAZARDS, isHazard, HazardKind } from './hazards';
import { HIT_SOUNDS, isHitSound, HitSound } from './hitSounds';
import { hasMoveBehavior } from './MoveBehavior';
import { hasThrowBehavior } from './ThrowBehavior';

// Only site-relative paths to known asset types are accepted. Levels are
// bundled at build time today, but this guard keeps an attacker-controlled
// level (e.g. a future level server) from injecting arbitrary URLs.
const ASSET_PATH = /^\/(?:[\w .-]+\/)*[\w .-]+\.(?:png|jpe?g|gif|svg|m4a|mp3|mp4)$/i;

function fail(message: string): never {
  throw new Error(`[level] ${message}`);
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function readString(
  source: Record<string, unknown>,
  key: string,
  context: string,
  allowEmpty = false,
): string {
  const value = source[key];
  if (typeof value !== 'string') fail(`${context}.${key} must be a string`);
  if (!allowEmpty && value.trim() === '') fail(`${context}.${key} must not be empty`);
  return value;
}

function readNumber(source: Record<string, unknown>, key: string, context: string): number {
  const value = source[key];
  if (typeof value !== 'number' || !Number.isFinite(value)) {
    fail(`${context}.${key} must be a finite number`);
  }
  return value;
}

function readBoolean(source: Record<string, unknown>, key: string, context: string): boolean {
  const value = source[key];
  if (typeof value !== 'boolean') fail(`${context}.${key} must be a boolean`);
  return value;
}

function readOptionalNumber(
  source: Record<string, unknown>,
  key: string,
  context: string,
): number | undefined {
  const value = source[key];
  if (value === undefined) {
    return undefined;
  }
  if (typeof value !== 'number' || !Number.isFinite(value)) {
    fail(`${context}.${key} must be a finite number`);
  }
  return value;
}

function readOptionalBoolean(
  source: Record<string, unknown>,
  key: string,
  context: string,
): boolean | undefined {
  const value = source[key];
  if (value === undefined) {
    return undefined;
  }
  if (typeof value !== 'boolean') {
    fail(`${context}.${key} must be a boolean`);
  }
  return value;
}

function readHazard(
  source: Record<string, unknown>,
  key: string,
  context: string,
): HazardKind | undefined {
  const value = source[key];
  if (value === undefined) {
    return undefined;
  }
  if (!isHazard(value)) {
    fail(`${context}.${key} must be a supported hazard (${HAZARDS.join(', ')})`);
  }
  return value;
}

function readAssetPath(
  source: Record<string, unknown>,
  key: string,
  context: string,
  allowEmpty = false,
): string {
  const value = readString(source, key, context, allowEmpty);
  if (value !== '' && !ASSET_PATH.test(value)) {
    fail(`${context}.${key} must be a site-relative asset path, got '${value}'`);
  }
  return value;
}

function readHitSound(
  source: Record<string, unknown>,
  key: string,
  context: string,
): HitSound | undefined {
  const value = source[key];
  if (value === undefined) {
    return undefined;
  }
  if (!isHitSound(value)) {
    fail(`${context}.${key} must be a supported hit sound (${HIT_SOUNDS.join(', ')})`);
  }
  return value;
}

function readCharacter(raw: unknown, context: string): JsonCharacter {
  if (!isRecord(raw)) fail(`${context} must be an object`);

  const moveBehavior = readString(raw, 'moveBehavior', context);
  if (!hasMoveBehavior(moveBehavior)) {
    fail(`${context}.moveBehavior is unknown move behavior '${moveBehavior}'`);
  }

  const throwBehavior = readString(raw, 'throwBehavior', context);
  if (!hasThrowBehavior(throwBehavior)) {
    fail(`${context}.throwBehavior is unknown throw behavior '${throwBehavior}'`);
  }

  return {
    name: readString(raw, 'name', context),
    zIndex: readString(raw, 'zIndex', context),
    imagePath: readAssetPath(raw, 'imagePath', context),
    positionX: readNumber(raw, 'positionX', context),
    positionY: readNumber(raw, 'positionY', context),
    moveBehavior,
    throwBehavior,
    throwAngle: readNumber(raw, 'throwAngle', context),
    throwPower: readNumber(raw, 'throwPower', context),
    thrownObjectImagePath: readAssetPath(raw, 'thrownObjectImagePath', context, true),
    throwAmmunition: readNumber(raw, 'throwAmmunition', context),
    collisionDetection: readBoolean(raw, 'collisionDetection', context),
    pointsToScore: readNumber(raw, 'pointsToScore', context),
    hitSound: readHitSound(raw, 'hitSound', context),
    spin: readOptionalBoolean(raw, 'spin', context),
    hazard: readHazard(raw, 'hazard', context),
  };
}

export function validateLevel(raw: unknown, label = 'level'): JsonLevel {
  if (!isRecord(raw)) fail(`${label} must be an object`);

  const levelName = readString(raw, 'levelName', label);
  const levelSound = readAssetPath(raw, 'levelSound', label);
  const levelEndSound = readAssetPath(raw, 'levelEndSound', label);

  const characterList = raw['characterList'];
  if (!Array.isArray(characterList) || characterList.length === 0) {
    fail(`${label}.characterList must be a non-empty array`);
  }

  const rawTutorial = raw['tutorial'];
  if (rawTutorial !== undefined && typeof rawTutorial !== 'boolean') {
    fail(`${label}.tutorial must be a boolean`);
  }
  const tutorial = typeof rawTutorial === 'boolean' ? rawTutorial : undefined;
  const wind = readOptionalNumber(raw, 'wind', label);

  return {
    levelName,
    levelSound,
    levelEndSound,
    characterList: characterList.map((character, index) =>
      readCharacter(character, `${label}.characterList[${index}]`),
    ),
    tutorial,
    wind,
  };
}
