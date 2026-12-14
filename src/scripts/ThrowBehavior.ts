import { Projectile } from './Characters';
import { GameEnv } from './GameObject';
import { Keyboarder } from './Keyboarder';
import { AudioManager } from './AudioManager';
import { logger } from './logger';

export interface ThrowBehavior {
  throwProjectile?(): void;
  update(currentTime: DOMHighResTimeStamp): void;
  draw(context: CanvasRenderingContext2D): void;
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
   *  convert angle from degree to Radian
   */
  private degToRad(degrees: number) {
    return (degrees * Math.PI) / 180;
  }

  /**
   *  projection on the x and y axis of the initial velocity vector of the Projectile
   */
  private computeSpeedVector() {
    const armAngleRad = this.degToRad(this.angleOfVelocityVector);
    this.xInitialVelocityVector = this.powerAsNormOfVelocityVector * Math.cos(armAngleRad);
    this.yInitialVelocityVector = this.powerAsNormOfVelocityVector * Math.sin(armAngleRad);
    this.xNormalizedVelocityVector = Math.cos(armAngleRad);
    this.yNormalizedVelocityVector = Math.sin(armAngleRad);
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
    context.lineTo(30 + (this.powerAsNormOfVelocityVector - 14.9) * 20, 550);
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
    if (this.powerAsNormOfVelocityVector < 30) {
      this.powerAsNormOfVelocityVector += 0.1;
    }
  }

  private powerDown() {
    if (this.powerAsNormOfVelocityVector > 15) {
      this.powerAsNormOfVelocityVector -= 0.1;
    }
  }

  throwProjectile() {
    if (this.remainingAmmunitions < 1) {
      this.gameEnv.levelcompleted();
      return;
    }
    const cFire = new Date().valueOf();
    if ((cFire - this.lastFire) / 1000 > 1 / this.fireRate) {
      this.loadThrowSound();
      this.gameEnv.addGameObjectToList(
        new Projectile(
          this.positionX,
          this.positionY,
          this.positionX,
          this.positionY,
          this.xInitialVelocityVector,
          this.yInitialVelocityVector,
          this.thrownObjectImagePath,
        ),
      );
      this.remainingAmmunitions = this.remainingAmmunitions - 1;
      this.gameEnv.setremainingAmmunitions(this.remainingAmmunitions);
      this.lastFire = cFire;
    }
  }

  private loadThrowSound() {
    this.audioManager.playOnce('/throw.mp4', 0.5);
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
