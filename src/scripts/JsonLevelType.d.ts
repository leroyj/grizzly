import type { HitSound } from './hitSounds';
import type { HazardKind } from './hazards';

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
  hazard?: HazardKind;
};

export type JsonLevel = {
  levelName: string;
  levelSound: string;
  levelEndSound: string;
  characterList: JsonCharacter[];
  tutorial?: boolean;
  wind?: number;
};
