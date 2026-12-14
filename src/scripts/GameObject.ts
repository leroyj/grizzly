import { Keyboarder } from './Keyboarder';
import { AudioManager } from './AudioManager';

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
}

export interface GameEnv {
  gameObjectList: GameObject[];
  keyboarder: Keyboarder;
  addGameObjectToList(gameObject: GameObject): void;
  setremainingAmmunitions(throwAmmunition: number): void;
  getKeyboarder(): Keyboarder;
  getAudioManager(): AudioManager;
  levelcompleted(): void;
  outOfAmmunition(): void;
}
