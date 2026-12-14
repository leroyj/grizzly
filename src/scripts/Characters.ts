import { GAME_HEIGHT, GAME_WIDTH, SPRITE_FRAME_COUNT } from './config';
import { logger } from './logger';
import { JsonCharacter } from './JsonLevelType';
import { GameEnv, GameObject } from './GameObject';
import { createMoveBehavior, MoveBehavior } from './MoveBehavior';
import { createThrowBehavior, ThrowBehavior } from './ThrowBehavior';

/**
 * Character Class (grizzly, lemmings...)
 */
export class Character extends GameObject {
  name: string;
  zIndex: string;
  imagePath: string;
  positionX: number;
  positionY: number;
  image: HTMLImageElement;
  moveBehavior!: MoveBehavior;
  throwBehavior!: ThrowBehavior;
  gameEnv: GameEnv;
  offsetOfSprite: number;
  collisionDetection: boolean;
  pointsToScore: number;

  constructor(character: JsonCharacter, gameEnv: GameEnv) {
    super();
    this.name = character.name;
    this.zIndex = character.zIndex;
    this.imagePath = character.imagePath;
    this.positionX = character.positionX;
    this.positionY = character.positionY;
    this.gameEnv = gameEnv;
    this.context = this.createContext();
    this.offsetOfSprite = 0;
    this.collisionDetection = character.collisionDetection;
    this.pointsToScore = character.pointsToScore;

    this.moveBehavior = createMoveBehavior(character.moveBehavior);
    this.throwBehavior = createThrowBehavior(character.throwBehavior, {
      positionX: this.positionX,
      positionY: this.positionY + 100,
      angle: character.throwAngle,
      power: character.throwPower,
      thrownObjectImagePath: character.thrownObjectImagePath,
      throwAmmunition: character.throwAmmunition,
      gameEnv,
    });

    this.image = new Image();
    this.image.src = character.imagePath; // with character images
  }

  update(currentTime: DOMHighResTimeStamp) {
    [this.positionX, this.positionY] = this.moveBehavior.move!(this.positionX, this.positionY);
    this.throwBehavior?.update(currentTime);
    this.offsetOfSprite += 1;
    if (this.offsetOfSprite >= SPRITE_FRAME_COUNT) this.offsetOfSprite -= SPRITE_FRAME_COUNT;
  }

  draw() {
    this.context.clearRect(0, 0, GAME_WIDTH, GAME_HEIGHT);
    //this.context.drawImage(this.image,this.positionX,this.positionY);
    this.drawSprite(
      this.image,
      this.positionX,
      this.positionY,
      SPRITE_FRAME_COUNT,
      Math.floor(this.offsetOfSprite),
    );
    this.throwBehavior?.draw();
  }

  private drawSprite(
    sprite: HTMLImageElement,
    positionX: number,
    positionY: number,
    numberOfSingleImage: number,
    offsiteOfSprite: number,
  ) {
    const imageDisplayedScale = numberOfSingleImage / SPRITE_FRAME_COUNT;
    const singleImageWidth = sprite.width / SPRITE_FRAME_COUNT;
    this.context.drawImage(
      sprite,
      singleImageWidth * offsiteOfSprite,
      0,
      singleImageWidth,
      sprite.height,
      positionX,
      positionY,
      singleImageWidth * imageDisplayedScale,
      sprite.height * imageDisplayedScale,
    );
  }
}

/**
 * Projectile Class that deals with ballistic
 */
export class Projectile extends GameObject {
  xNextPosition!: number;
  yNextPosition!: number;
  xInitialSpeedVector!: number;
  yInitialSpeedVector!: number;
  birthTime: DOMHighResTimeStamp;
  thrownObjectImagePath!: string;
  reqId: number = 0;
  step: number = 0;
  ready: boolean = false;
  collisionDetection: boolean = true;

  constructor(
    positionX: number,
    positionY: number,
    xNextPosition: number,
    yNextPosition: number,
    xInitialSpeedVector: number,
    yInitialSpeedVector: number,
    thrownObjectImagePath: string,
  ) {
    super();
    this.birthTime = -1;
    this.name = 'projectile-' + Date.now().toString();
    logger.debug(this.name);
    this.zIndex = '20';
    this.context = this.createContext();
    this.positionX = positionX;
    this.positionY = positionY;
    this.xNextPosition = xNextPosition;
    this.yNextPosition = yNextPosition;
    this.xInitialSpeedVector = xInitialSpeedVector;
    this.yInitialSpeedVector = yInitialSpeedVector;
    this.initialize(thrownObjectImagePath);
  }

  initialize(thrownObjectImagePath: string) {
    this.image = new Image();
    this.image.onload = () => {
      this.ready = true;
      logger.debug('INFO: fish image onload done');
    };
    this.thrownObjectImagePath = thrownObjectImagePath;
    this.image.src = thrownObjectImagePath;
    logger.debug(this.image + ' - ' + this.positionX + ' - ' + this.positionY);
    //        this.context.imageSmoothingEnabled = false;
  }

  update(timeStamp: DOMHighResTimeStamp) {
    if (this.birthTime === -1) {
      this.birthTime = timeStamp;
    }
    const currentTime = (timeStamp - this.birthTime) / 50;
    if (this.ready) {
      if (
        this.yNextPosition < -100 ||
        this.yNextPosition > 550 ||
        this.xNextPosition > GAME_WIDTH ||
        this.xNextPosition < 0
      ) {
        this.ready = false;
        this.outOfGame = true;
      } else {
        this.positionX = this.xNextPosition;
        this.positionY = this.yNextPosition;
        this.xNextPosition = Math.round(this.xInitialSpeedVector * currentTime + this.positionX);
        this.yNextPosition = Math.round(
          5 * currentTime * currentTime - this.yInitialSpeedVector * currentTime + this.positionY,
        );
        logger.debug(
          't:' +
            currentTime +
            ' x:' +
            this.xNextPosition +
            ' y:' +
            this.yNextPosition +
            ' oldx:' +
            this.positionX +
            ' oldy:' +
            this.positionY,
        );
        this.step += 1;
        if (this.step >= SPRITE_FRAME_COUNT) this.step -= SPRITE_FRAME_COUNT;
      }
    }
  }

  draw() {
    if (this.ready) {
      this.context.clearRect(0, 0, GAME_WIDTH, GAME_HEIGHT);
      //this.context.clearRect(this.xCurrentPosition-32,this.yCurrentPosition-32,64,64 );
      this.drawSprite(this.xNextPosition, this.yNextPosition, 2, Math.floor(this.step));
    }
  }

  private drawSprite(x: number, y: number, r: number, step: number) {
    const s = r / SPRITE_FRAME_COUNT;
    this.context.drawImage(
      this.image,
      128 * step,
      0,
      128,
      128,
      x - 64 * s,
      y - 64 * s,
      128 * s,
      128 * s,
    );
  }
}
