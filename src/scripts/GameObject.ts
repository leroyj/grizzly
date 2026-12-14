import { GAME_HEIGHT, GAME_WIDTH } from './config';
import { Keyboarder } from './Keyboarder';

export abstract class GameObject {
  name: string = '';
  zIndex: string = '';
  image!: HTMLImageElement;
  outOfGame: boolean = false;
  positionX: number = 0;
  positionY: number = 0;
  collisionDetection: boolean = false;
  context!: CanvasRenderingContext2D;
  //    abstract initialize():void;
  abstract update(currentTime: DOMHighResTimeStamp): void;
  abstract draw(): void;
  createContext(): CanvasRenderingContext2D {
    const canvas = document.createElement('canvas');
    canvas.id = this.name;
    canvas.width = GAME_WIDTH;
    canvas.height = GAME_HEIGHT;
    canvas.style.zIndex = this.zIndex;
    canvas.style.position = 'absolute';
    canvas.style.outline = 'rgb(70, 35, 7) 20px outset';
    const gameElement: Element =
      document.getElementById('game') ??
      (() => {
        throw new Error('ERROR: No game Element in HTML page');
      })();
    gameElement.appendChild(canvas);
    return (
      canvas.getContext('2d') ??
      (() => {
        throw new Error('ERROR: No background context');
      })()
    );
  }
  wipeCanvas() {
    this.context.clearRect(0, 0, GAME_WIDTH, GAME_HEIGHT);
  }
}

export interface GameEnv {
  gameObjectList: GameObject[];
  keyboarder: Keyboarder;
  addGameObjectToList(gameObject: GameObject): void;
  setremainingAmmunitions(throwAmmunition: number): void;
  getKeyboarder(): Keyboarder;
  levelcompleted(): void;
}
