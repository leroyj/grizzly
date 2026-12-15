import type { HitSound } from './hitSounds';

export type JsonCharacter = {
  name: string;
  zIndex: string;
  imagePath: string;
  positionX: number;
  positionY: number;
  moveBehavior: string;
  throwBehavior: string;
  throwAngle: number;
  throwPower: number;
  thrownObjectImagePath: string;
  throwAmmunition: number;
  collisionDetection: boolean;
  pointsToScore: number;
  hitSound?: HitSound;
  spin?: boolean;
};

export type JsonLevel = {
  levelName: string;
  levelSound: string;
  levelEndSound: string;
  characterList: JsonCharacter[];
  tutorial?: boolean;
  wind?: number;
};
