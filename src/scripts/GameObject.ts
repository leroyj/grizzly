import { Keyboarder } from './Keyboarder';
import type { AudioManager } from './AudioManager';
import type { Box } from './collision';

export type GameObjectKind = 'character' | 'projectile' | 'particle';

export abstract class GameObject {
  name: string = '';
  zIndex: string = '';
  image!: HTMLImageElement;
  outOfGame: boolean = false;
  positionX: number = 0;
  positionY: number = 0;
  collisionDetection: boolean = false;

  abstract readonly kind: GameObjectKind;
  abstract update(currentTime: DOMHighResTimeStamp): void;
  abstract draw(context: CanvasRenderingContext2D): void;

  /** Default box for entities that never take part in collisions. */
  collisionBox(): Box {
    return {
      x: this.positionX,
      y: this.positionY,
      width: this.image ? this.image.width : 0,
      height: this.image ? this.image.height : 0,
    };
  }
}

export interface GameEnv {
  gameObjectList: GameObject[];
  keyboarder: Keyboarder;
  addGameObjectToList(gameObject: GameObject): void;
  setremainingAmmunitions(throwAmmunition: number): void;
  getKeyboarder(): Keyboarder;
  getAudioManager(): AudioManager;
  getWind(): number;
  levelcompleted(): void;
  outOfAmmunition(): void;
}
