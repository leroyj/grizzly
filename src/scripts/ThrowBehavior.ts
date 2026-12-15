import { Projectile } from './Characters';
import { computeVelocity } from './ballistics';
import { MAX_POWER, MIN_POWER, powerBarEndX } from './aiming';
import { GameEnv } from './GameObject';
import { Keyboarder } from './Keyboarder';
import { AudioManager } from './AudioManager';
import { logger } from './logger';

export interface ThrowBehavior {
  throwProjectile?(): void;
  update(currentTime: DOMHighResTimeStamp): void;
  draw(context: CanvasRenderingContext2D): void;
  setAim?(angle: number, power: number): void;
  setAmmunition?(ammunition: number): void;
}

export class ThrowNot implements ThrowBehavior {
  constructor(
    positionX: number,
    positionY: number,
    Angle: number,
    Power: number,
    thrownObjectImagePath: string,
    throwAmmunition: number,
    gameEnv: GameEnv,
  ) {
    logger.debug(
      'ThrowNot created - posx:' +
        positionX +
        ' posy:' +
        positionY +
        ' Angle:' +
        Angle +
        ' Power:' +
        Power +
        ' ThrwnImgPth:' +
        thrownObjectImagePath +
        ' Ammo:' +
        throwAmmunition +
        'GameEnv:' +
        gameEnv,
    );
  }
  throwProjectile(): void {
    //Nada
  }
  draw() {}
  update() {}
}

export class ThrowBalistics implements ThrowBehavior {
  positionX: number;
  positionY: number;
  angleOfVelocityVector: number;
  powerAsNormOfVelocityVector: number;
  xInitialVelocityVector!: number;
  yInitialVelocityVector!: number;
  xNormalizedVelocityVector!: number;
  yNormalizedVelocityVector!: number;
  lastFire: number = new Date().valueOf();
  fireRate = 3;
  remainingAmmunitions: number;
  thrownObjectImagePath: string;
  gameEnv: GameEnv;
  keyboarder: Keyboarder;
  audioManager: AudioManager;

  constructor(
    positionX: number,
    positionY: number,
    Angle: number,
    Power: number,
    thrownObjectImagePath: string,
    throwAmmunition: number,
    gameEnv: GameEnv,
  ) {
    this.positionX = positionX;
    this.positionY = positionY;
    this.angleOfVelocityVector = Angle;
    this.powerAsNormOfVelocityVector = Power;
    this.remainingAmmunitions = throwAmmunition;
    this.thrownObjectImagePath = thrownObjectImagePath;
    this.gameEnv = gameEnv;
    this.gameEnv.setremainingAmmunitions(this.remainingAmmunitions);
    this.keyboarder = gameEnv.getKeyboarder();
    this.audioManager = gameEnv.getAudioManager();
    this.computeSpeedVector();
  }

  /**
   *  projection on the x and y axis of the initial velocity vector of the Projectile
   */
  private computeSpeedVector() {
    const velocity = computeVelocity(this.angleOfVelocityVector, this.powerAsNormOfVelocityVector);
    this.xInitialVelocityVector = velocity.x;
    this.yInitialVelocityVector = velocity.y;
    this.xNormalizedVelocityVector = velocity.normalizedX;
    this.yNormalizedVelocityVector = velocity.normalizedY;
  }

  /** Live tuning: change the aim without restarting the level. */
  setAim(angle: number, power: number): void {
    this.angleOfVelocityVector = angle;
    this.powerAsNormOfVelocityVector = power;
    this.computeSpeedVector();
  }

  /** Live tuning: change the remaining ammunition. */
  setAmmunition(ammunition: number): void {
    this.remainingAmmunitions = ammunition;
    this.gameEnv.setremainingAmmunitions(ammunition);
  }

  /**
   *  Draw Grizzly arm
   */
  draw(context: CanvasRenderingContext2D) {
    const tox = this.positionX + 50 * this.xNormalizedVelocityVector;
    const toy = this.positionY - 50 * this.yNormalizedVelocityVector;
    const dx = tox - this.positionX;
    const dy = toy - this.positionY;
    const angle = Math.atan2(dy, dx);
    const headlen = 10;
    // Compute initial velocity vector
    this.computeSpeedVector();
    context.save();
    // Draw Vector Body
    context.beginPath();
    context.strokeStyle = 'red';
    context.lineWidth = 3;
    context.setLineDash([8, 2]);
    context.moveTo(this.positionX, this.positionY);
    context.lineTo(tox, toy);
    // Draw Vector Array
    context.lineTo(
      tox - headlen * Math.cos(angle - Math.PI / 6),
      toy - headlen * Math.sin(angle - Math.PI / 6),
    );
    context.moveTo(tox, toy);
    context.lineTo(
      tox - headlen * Math.cos(angle + Math.PI / 6),
      toy - headlen * Math.sin(angle + Math.PI / 6),
    );
    context.stroke();
    context.restore();
    // Draw Power Bar (norm of the velocity vector)
    context.save();
    context.beginPath();
    context.moveTo(30, 550);
    context.strokeStyle = 'orange';
    context.lineCap = 'round';
    context.lineWidth = 12;
    context.lineTo(233, 550);
    context.stroke();
    context.restore();
    context.save();
    context.beginPath();
    context.moveTo(30, 550);
    context.strokeStyle = 'Red';
    context.lineCap = 'round';
    context.lineWidth = 10;
    context.lineTo(powerBarEndX(this.powerAsNormOfVelocityVector), 550);
    context.stroke();
    context.restore();
  }

  update() {
    if (this.keyboarder.keyState.SPACE) {
      this.keyboarder.keyState.SPACE = false;
      this.throwProjectile();
    }
    if (this.keyboarder.keyState.DOWN) {
      this.lower();
    }
    if (this.keyboarder.keyState.UP) {
      this.higher();
    }
    if (this.keyboarder.keyState.LEFT) {
      this.powerDown();
    }
    if (this.keyboarder.keyState.RIGHT) {
      this.powerUp();
    }
  }

  private higher() {
    if (this.angleOfVelocityVector < 120) {
      this.angleOfVelocityVector += 1;
    }
  }

  private lower() {
    if (this.angleOfVelocityVector > 10) {
      this.angleOfVelocityVector -= 1;
    }
  }

  private powerUp() {
    if (this.powerAsNormOfVelocityVector < MAX_POWER) {
      this.powerAsNormOfVelocityVector += 0.1;
    }
  }

  private powerDown() {
    if (this.powerAsNormOfVelocityVector > MIN_POWER) {
      this.powerAsNormOfVelocityVector -= 0.1;
    }
  }

  throwProjectile() {
    if (this.remainingAmmunitions < 1) {
      this.gameEnv.outOfAmmunition();
      return;
    }
    const cFire = new Date().valueOf();
    if ((cFire - this.lastFire) / 1000 > 1 / this.fireRate) {
      this.loadThrowSound();
      this.gameEnv.addGameObjectToList(
        new Projectile(
          this.positionX,
          this.positionY,
          this.xInitialVelocityVector,
          this.yInitialVelocityVector,
          this.thrownObjectImagePath,
          this.gameEnv.getWind(),
        ),
      );
      this.remainingAmmunitions = this.remainingAmmunitions - 1;
      this.gameEnv.setremainingAmmunitions(this.remainingAmmunitions);
      this.lastFire = cFire;
    }
  }

  private loadThrowSound() {
    this.audioManager.playOnce('/throw.mp4', 0.8);
  }
}

export type ThrowBehaviorArgs = {
  positionX: number;
  positionY: number;
  angle: number;
  power: number;
  thrownObjectImagePath: string;
  throwAmmunition: number;
  gameEnv: GameEnv;
};

type ThrowBehaviorFactory = (args: ThrowBehaviorArgs) => ThrowBehavior;

/**
 * Registry of available throw behaviors, keyed by the name used in level JSON.
 * A Map is used so inherited object keys can never be resolved as behaviors.
 */
const throwBehaviorFactories = new Map<string, ThrowBehaviorFactory>([
  [
    'ThrowNot',
    (args) =>
      new ThrowNot(
        args.positionX,
        args.positionY,
        args.angle,
        args.power,
        args.thrownObjectImagePath,
        args.throwAmmunition,
        args.gameEnv,
      ),
  ],
  [
    'ThrowBalistics',
    (args) =>
      new ThrowBalistics(
        args.positionX,
        args.positionY,
        args.angle,
        args.power,
        args.thrownObjectImagePath,
        args.throwAmmunition,
        args.gameEnv,
      ),
  ],
]);

export function createThrowBehavior(name: string, args: ThrowBehaviorArgs): ThrowBehavior {
  const factory = throwBehaviorFactories.get(name);
  if (!factory) {
    throw new Error(
      `[ThrowBehavior] Unknown throw behavior '${name}'. Known behaviors: ${[...throwBehaviorFactories.keys()].join(', ')}`,
    );
  }
  return factory(args);
}

export function hasThrowBehavior(name: string): boolean {
  return throwBehaviorFactories.has(name);
}
